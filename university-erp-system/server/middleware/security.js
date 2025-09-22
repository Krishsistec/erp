const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { rateLimitConfig } = require('../config/auth');

// Rate limiting configuration
const createRateLimit = (windowMs, maxRequests, message) => {
    return rateLimit({
        windowMs: windowMs || rateLimitConfig.windowMs,
        max: maxRequests || rateLimitConfig.maxRequests,
        message: message || rateLimitConfig.message,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json(message || rateLimitConfig.message);
        }
    });
};

// General rate limiter
const generalLimiter = createRateLimit();

// Strict rate limiter for auth endpoints
const authLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    5, // limit each IP to 5 requests per windowMs
    {
        success: false,
        message: 'Too many authentication attempts from this IP, please try again after 15 minutes'
    }
);

// API rate limiter
const apiLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    200, // limit each IP to 200 requests per windowMs
    {
        success: false,
        message: 'Too many API requests from this IP, please try again later'
    }
);

// File upload rate limiter
const uploadLimiter = createRateLimit(
    60 * 60 * 1000, // 1 hour
    10, // limit each IP to 10 uploads per hour
    {
        success: false,
        message: 'Too many file uploads from this IP, please try again after an hour'
    }
);

// Security headers configuration
const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://accounts.google.com", "https://login.microsoftonline.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https:", "blob:"],
            connectSrc: ["'self'", "https://api.openai.com"],
            frameSrc: ["https://accounts.google.com", "https://login.microsoftonline.com"],
            mediaSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
});

// CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            'http://localhost:3000',
            'https://localhost:3000',
            'http://localhost:3001',
            'https://localhost:3001',
            process.env.CLIENT_URL
        ];
        
        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['Set-Cookie']
};

// Request logger middleware
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.originalUrl;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || '';
    
    console.log(`[${timestamp}] ${method} ${url} - ${ip} - ${userAgent}`);
    
    // Log response time
    const startTime = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const statusCode = res.statusCode;
        console.log(`[${timestamp}] ${method} ${url} - ${statusCode} - ${duration}ms`);
    });
    
    next();
};

// Error handling middleware
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log error
    console.error('Error:', err);

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = { message, statusCode: 404 };
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = { message, statusCode: 400 };
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = { message, statusCode: 400 };
    }

    // MySQL errors
    if (err.code === 'ER_DUP_ENTRY') {
        const message = 'Duplicate entry found';
        error = { message, statusCode: 400 };
    }

    if (err.code === 'ER_NO_SUCH_TABLE') {
        const message = 'Database table not found';
        error = { message, statusCode: 500 };
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        const message = 'Invalid token';
        error = { message, statusCode: 401 };
    }

    if (err.name === 'TokenExpiredError') {
        const message = 'Token expired';
        error = { message, statusCode: 401 };
    }

    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

// Not found middleware
const notFound = (req, res, next) => {
    const error = new Error(`Not found - ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        message: error.message
    });
};

// Input sanitization middleware
const sanitizeInput = (req, res, next) => {
    // Remove any potential XSS attacks from request body
    const sanitize = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                // Basic XSS prevention - remove script tags and dangerous attributes
                obj[key] = obj[key]
                    .replace(/<script[^>]*>.*?<\/script>/gi, '')
                    .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
                    .replace(/javascript:/gi, '')
                    .replace(/on\w+\s*=/gi, '');
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                sanitize(obj[key]);
            }
        }
    };

    if (req.body) {
        sanitize(req.body);
    }
    if (req.query) {
        sanitize(req.query);
    }
    if (req.params) {
        sanitize(req.params);
    }

    next();
};

// File upload validation
const validateFileUpload = (allowedTypes = [], maxSize = 5 * 1024 * 1024) => {
    return (req, res, next) => {
        if (!req.file && !req.files) {
            return next();
        }

        const files = req.files || [req.file];
        
        for (let file of files) {
            // Check file size
            if (file.size > maxSize) {
                return res.status(400).json({
                    success: false,
                    message: `File size too large. Maximum allowed size is ${maxSize / (1024 * 1024)}MB`
                });
            }

            // Check file type
            if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
                });
            }
        }

        next();
    };
};

module.exports = {
    generalLimiter,
    authLimiter,
    apiLimiter,
    uploadLimiter,
    securityHeaders,
    corsOptions,
    requestLogger,
    errorHandler,
    notFound,
    sanitizeInput,
    validateFileUpload
};