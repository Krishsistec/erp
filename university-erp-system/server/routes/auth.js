const express = require('express');
const {
    register,
    login,
    getMe,
    logout,
    updateProfile,
    changePassword,
    registerValidation,
    loginValidation,
    changePasswordValidation
} = require('../controllers/authController');

const { protect, updateLastLogin } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');

const router = express.Router();

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', authLimiter, registerValidation, register);

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post('/login', authLimiter, loginValidation, login);

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, updateLastLogin, getMe);

// @desc    Logout user
// @route   GET /api/auth/logout
// @access  Private
router.get('/logout', logout);

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, updateProfile);

// @desc    Change password
// @route   PUT /api/auth/changepassword
// @access  Private
router.put('/changepassword', protect, changePasswordValidation, changePassword);

// @desc    Check authentication status
// @route   GET /api/auth/check
// @access  Public
router.get('/check', (req, res) => {
    let token;
    
    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    // Check for token in cookies
    else if (req.cookies.token) {
        token = req.cookies.token;
    }

    res.status(200).json({
        success: true,
        authenticated: !!token,
        message: token ? 'User is authenticated' : 'User is not authenticated'
    });
});

module.exports = router;