const { verifyToken } = require('../config/auth');
const { executeQuery } = require('../config/database');

// Protect routes - require authentication
const protect = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }

    try {
        // Verify token
        const decoded = verifyToken(token);

        // Get user from database
        const user = await executeQuery(
            'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.id = ?',
            [decoded.id]
        );

        if (!user.length) {
            return res.status(401).json({
                success: false,
                message: 'No user found with this token'
            });
        }

        if (!user[0].is_active) {
            return res.status(401).json({
                success: false,
                message: 'User account is deactivated'
            });
        }

        // Add user to request object
        req.user = user[0];
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route'
        });
    }
};

// Grant access to specific roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }
        next();
    };
};

// Optional authentication - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
    let token;

    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
        token = req.cookies.token;
    }

    if (token) {
        try {
            // Verify token
            const decoded = verifyToken(token);

            // Get user from database
            const user = await executeQuery(
                'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.id = ?',
                [decoded.id]
            );

            if (user.length && user[0].is_active) {
                req.user = user[0];
            }
        } catch (error) {
            // Token is invalid but we don't fail the request
            console.log('Invalid token in optional auth:', error.message);
        }
    }

    next();
};

// Check if user owns the resource or is admin
const checkOwnership = (userIdField = 'user_id') => {
    return (req, res, next) => {
        const resourceUserId = req.body[userIdField] || req.params[userIdField] || req.query[userIdField];
        
        if (req.user.role === 'admin') {
            return next(); // Admins can access anything
        }

        // For students - check if they're accessing their own data
        if (req.user.role === 'student' && req.user.id != resourceUserId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this resource'
            });
        }

        // For faculty - additional logic can be added based on requirements
        if (req.user.role === 'faculty') {
            // Faculty can access data related to their courses/classes
            return next();
        }

        next();
    };
};

// Biometric verification middleware (simulation for MVP)
const biometricAuth = async (req, res, next) => {
    try {
        const { biometricData, sessionCode } = req.body;

        if (!biometricData || !sessionCode) {
            return res.status(400).json({
                success: false,
                message: 'Biometric data and session code are required'
            });
        }

        // In a real implementation, this would verify actual biometric data
        // For MVP, we'll simulate verification
        const isValidBiometric = biometricData === 'simulated_biometric_data';
        
        if (!isValidBiometric) {
            return res.status(401).json({
                success: false,
                message: 'Biometric verification failed'
            });
        }

        // Check if session code is valid
        const session = await executeQuery(
            'SELECT * FROM attendance_sessions WHERE session_code = ? AND is_active = true AND session_date = CURDATE()',
            [sessionCode]
        );

        if (!session.length) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired session code'
            });
        }

        req.attendanceSession = session[0];
        next();
    } catch (error) {
        console.error('Biometric auth error:', error);
        return res.status(500).json({
            success: false,
            message: 'Biometric verification error'
        });
    }
};

// Update last login time
const updateLastLogin = async (req, res, next) => {
    try {
        if (req.user) {
            await executeQuery(
                'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
                [req.user.id]
            );
        }
        next();
    } catch (error) {
        console.error('Update last login error:', error);
        // Don't fail the request if this fails
        next();
    }
};

module.exports = {
    protect,
    authorize,
    optionalAuth,
    checkOwnership,
    biometricAuth,
    updateLastLogin
};