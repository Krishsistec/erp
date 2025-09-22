const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');

// Import configurations
require('dotenv').config();
const { testConnection, initializeDatabase } = require('./config/database');

// Import middleware
const { 
    securityHeaders, 
    corsOptions, 
    requestLogger, 
    errorHandler, 
    notFound, 
    sanitizeInput,
    generalLimiter
} = require('./middleware/security');

// Import routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const attendanceRoutes = require('./routes/attendance');
const scheduleRoutes = require('./routes/schedule');
const onlineClassRoutes = require('./routes/onlineClasses');
const examRoutes = require('./routes/exams');
const feeRoutes = require('./routes/fees');
const libraryRoutes = require('./routes/library');
const hostelRoutes = require('./routes/hostel');
const aiAssistantRoutes = require('./routes/aiAssistant');

const app = express();
const PORT = process.env.PORT || 5000;
const HTTPS_PORT = process.env.HTTPS_PORT || 5443;

// Trust proxy (for production)
app.set('trust proxy', 1);

// Security middleware
app.use(securityHeaders);

// CORS
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Request logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}
app.use(requestLogger);

// Rate limiting
app.use(generalLimiter);

// Input sanitization
app.use(sanitizeInput);

// Static files (for uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'University ERP Server is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/online-classes', onlineClassRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/hostel', hostelRoutes);
app.use('/api/ai-assistant', aiAssistantRoutes);

// Serve static files from React app (for production)
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/build')));
    
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
    });
}

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

// SSL Certificate paths
const sslKeyPath = process.env.SSL_KEY_PATH || path.join(__dirname, 'certificates', 'private-key.pem');
const sslCertPath = process.env.SSL_CERT_PATH || path.join(__dirname, 'certificates', 'certificate.pem');

// Create self-signed certificates if they don't exist (for development)
const createSelfSignedCert = () => {
    const certDir = path.join(__dirname, 'certificates');
    
    // Create certificates directory if it doesn't exist
    if (!fs.existsSync(certDir)) {
        fs.mkdirSync(certDir, { recursive: true });
    }

    // Check if certificates already exist
    if (fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath)) {
        return;
    }

    console.log('🔒 Creating self-signed SSL certificates for development...');
    
    // This is a basic self-signed cert for development
    // In production, use proper SSL certificates from a CA
    const { execSync } = require('child_process');
    
    try {
        execSync(`openssl req -x509 -newkey rsa:4096 -keyout "${sslKeyPath}" -out "${sslCertPath}" -days 365 -nodes -subj "/C=IN/ST=MP/L=Bhopal/O=SiSTec University/OU=IT Department/CN=localhost"`, {
            stdio: 'ignore'
        });
        console.log('✅ Self-signed SSL certificates created successfully');
    } catch (error) {
        console.log('⚠️  Could not create SSL certificates automatically. Please create them manually or use HTTP.');
        console.log('💡 For development, you can also set NODE_ENV=development to skip HTTPS');
    }
};

// Start server function
const startServer = async () => {
    try {
        // Test database connection
        console.log('🔄 Testing database connection...');
        await testConnection();
        
        // Initialize database
        console.log('🔄 Checking database schema...');
        await initializeDatabase();
        
        console.log('✅ Server configuration validated');
        console.log('🚀 Starting University ERP Server...');
        
        // Start HTTP server
        const httpServer = http.createServer(app);
        httpServer.listen(PORT, () => {
            console.log(`\n🌐 HTTP Server running on port ${PORT}`);
            console.log(`📍 HTTP URL: http://localhost:${PORT}`);
            console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
        });

        // Start HTTPS server if certificates are available
        if (process.env.NODE_ENV !== 'development' || process.env.ENABLE_HTTPS === 'true') {
            createSelfSignedCert();
            
            if (fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath)) {
                const httpsOptions = {
                    key: fs.readFileSync(sslKeyPath),
                    cert: fs.readFileSync(sslCertPath)
                };
                
                const httpsServer = https.createServer(httpsOptions, app);
                httpsServer.listen(HTTPS_PORT, () => {
                    console.log(`\n🔒 HTTPS Server running on port ${HTTPS_PORT}`);
                    console.log(`📍 HTTPS URL: https://localhost:${HTTPS_PORT}`);
                    console.log(`🏥 Health Check: https://localhost:${HTTPS_PORT}/health`);
                });
            }
        }

        console.log('\n📚 University ERP System');
        console.log('====================================');
        console.log('🎓 Features Available:');
        console.log('   • Student & Faculty Authentication');
        console.log('   • Biometric Attendance System');
        console.log('   • Class Schedule Management');
        console.log('   • Online Classes Integration');
        console.log('   • Exam & Results Management');
        console.log('   • Fee Payment System');
        console.log('   • Library Management');
        console.log('   • Hostel Management');
        console.log('   • AI-Powered Assistant');
        console.log('====================================');
        console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🗄️  Database: ${process.env.DB_NAME || 'university_erp'}`);
        
        if (process.env.NODE_ENV === 'development') {
            console.log('\n💻 Development Mode Active');
            console.log('🔍 API Documentation: Create a README.md for API endpoints');
            console.log('🎨 Frontend: Start the React app on port 3000');
        }
        
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.error('Unhandled Promise Rejection:', err.message);
    // Close server & exit process
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message);
    process.exit(1);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
    console.log(`\n📴 ${signal} received. Shutting down gracefully...`);
    process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start the server
startServer();