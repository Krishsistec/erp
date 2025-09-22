const { body, validationResult } = require('express-validator');
const { 
    hashPassword, 
    comparePassword, 
    sendTokenResponse,
    validatePassword 
} = require('../config/auth');
const { executeQuery, executeTransaction } = require('../config/database');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { email, password, role, studentId, facultyId, firstName, lastName, phone, course, semester, department } = req.body;

        // Check if user already exists
        const existingUser = await executeQuery(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Validate password strength
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.valid) {
            return res.status(400).json({
                success: false,
                message: passwordValidation.message
            });
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user and profile in transaction
        const queries = [
            {
                query: 'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
                params: [email, hashedPassword, role]
            }
        ];

        // Add student profile if role is student
        if (role === 'student') {
            if (!studentId || !firstName || !lastName) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID, first name, and last name are required for student registration'
                });
            }

            // Check if student ID already exists
            const existingStudent = await executeQuery(
                'SELECT id FROM students WHERE student_id = ?',
                [studentId]
            );

            if (existingStudent.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID already exists'
                });
            }

            queries.push({
                query: 'INSERT INTO students (user_id, student_id, first_name, last_name, phone, course, semester) VALUES (LAST_INSERT_ID(), ?, ?, ?, ?, ?, ?)',
                params: [studentId, firstName, lastName, phone, course, semester]
            });
        }

        // Add faculty profile if role is faculty
        if (role === 'faculty') {
            if (!facultyId || !firstName || !lastName) {
                return res.status(400).json({
                    success: false,
                    message: 'Faculty ID, first name, and last name are required for faculty registration'
                });
            }

            // Check if faculty ID already exists
            const existingFaculty = await executeQuery(
                'SELECT id FROM faculty WHERE faculty_id = ?',
                [facultyId]
            );

            if (existingFaculty.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Faculty ID already exists'
                });
            }

            queries.push({
                query: 'INSERT INTO faculty (user_id, faculty_id, first_name, last_name, department, phone) VALUES (LAST_INSERT_ID(), ?, ?, ?, ?, ?)',
                params: [facultyId, firstName, lastName, department, phone]
            });
        }

        // Execute transaction
        await executeTransaction(queries);

        // Get complete user data
        const user = await executeQuery(
            'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.email = ?',
            [email]
        );

        sendTokenResponse(user[0], 201, res);
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { email, password, studentId } = req.body;

        let user;
        
        // Login with email
        if (email) {
            user = await executeQuery(
                'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.email = ?',
                [email]
            );
        } 
        // Login with student ID
        else if (studentId) {
            user = await executeQuery(
                'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name FROM users u JOIN students s ON u.id = s.user_id WHERE s.student_id = ?',
                [studentId]
            );
        } else {
            return res.status(400).json({
                success: false,
                message: 'Email or Student ID is required'
            });
        }

        if (!user.length) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (!user[0].is_active) {
            return res.status(401).json({
                success: false,
                message: 'Account has been deactivated'
            });
        }

        // Check password
        const isMatch = await comparePassword(password, user[0].password_hash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        sendTokenResponse(user[0], 200, res);
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
    try {
        // Get complete user data
        const user = await executeQuery(
            'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, s.course, s.semester, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name, f.department FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.id = ?',
            [req.user.id]
        );

        if (!user.length) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Remove sensitive information
        const userResponse = { ...user[0] };
        delete userResponse.password_hash;

        res.status(200).json({
            success: true,
            user: userResponse
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// @desc    Logout user / clear cookie
// @route   GET /api/auth/logout
// @access  Private
const logout = async (req, res, next) => {
    try {
        res.cookie('token', 'none', {
            expires: new Date(Date.now() + 10 * 1000),
            httpOnly: true
        });

        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during logout'
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
const updateProfile = async (req, res, next) => {
    try {
        const { firstName, lastName, phone, address } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        let queries = [];

        if (userRole === 'student') {
            queries.push({
                query: 'UPDATE students SET first_name = ?, last_name = ?, phone = ?, address = ? WHERE user_id = ?',
                params: [firstName, lastName, phone, address, userId]
            });
        } else if (userRole === 'faculty') {
            queries.push({
                query: 'UPDATE faculty SET first_name = ?, last_name = ?, phone = ? WHERE user_id = ?',
                params: [firstName, lastName, phone, userId]
            });
        }

        if (queries.length > 0) {
            await executeTransaction(queries);
        }

        // Get updated user data
        const user = await executeQuery(
            'SELECT u.*, s.student_id, s.first_name as s_first_name, s.last_name as s_last_name, s.course, s.semester, f.faculty_id, f.first_name as f_first_name, f.last_name as f_last_name, f.department FROM users u LEFT JOIN students s ON u.id = s.user_id LEFT JOIN faculty f ON u.id = f.user_id WHERE u.id = ?',
            [userId]
        );

        const userResponse = { ...user[0] };
        delete userResponse.password_hash;

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: userResponse
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during profile update'
        });
    }
};

// @desc    Change password
// @route   PUT /api/auth/changepassword
// @access  Private
const changePassword = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        // Get current user with password
        const user = await executeQuery(
            'SELECT password_hash FROM users WHERE id = ?',
            [userId]
        );

        // Check current password
        const isMatch = await comparePassword(currentPassword, user[0].password_hash);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Validate new password strength
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.valid) {
            return res.status(400).json({
                success: false,
                message: passwordValidation.message
            });
        }

        // Hash new password
        const hashedPassword = await hashPassword(newPassword);

        // Update password
        await executeQuery(
            'UPDATE users SET password_hash = ? WHERE id = ?',
            [hashedPassword, userId]
        );

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during password change'
        });
    }
};

// Validation rules
const registerValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('role').isIn(['student', 'faculty', 'admin']).withMessage('Invalid role'),
    body('firstName').optional().trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters long'),
    body('lastName').optional().trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters long')
];

const loginValidation = [
    body('password').notEmpty().withMessage('Password is required')
];

const changePasswordValidation = [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long')
];

module.exports = {
    register,
    login,
    getMe,
    logout,
    updateProfile,
    changePassword,
    registerValidation,
    loginValidation,
    changePasswordValidation
};