const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { executeQuery } = require('../config/database');

const router = express.Router();

// @desc    Get class schedule for student
// @route   GET /api/schedule/student
// @access  Private (Student)
router.get('/student', protect, authorize('student'), async (req, res) => {
    try {
        const schedule = await executeQuery(`
            SELECT cs.*, c.course_name, c.course_code, f.first_name, f.last_name
            FROM class_schedule cs
            JOIN courses c ON cs.course_id = c.id
            JOIN faculty f ON cs.faculty_id = f.id
            WHERE cs.semester = (SELECT semester FROM students WHERE user_id = ?)
            AND cs.is_active = true
            ORDER BY FIELD(cs.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'), cs.start_time
        `, [req.user.id]);

        res.status(200).json({ success: true, data: schedule });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching schedule' });
    }
});

// @desc    Get class schedule for faculty
// @route   GET /api/schedule/faculty
// @access  Private (Faculty)
router.get('/faculty', protect, authorize('faculty'), async (req, res) => {
    try {
        const schedule = await executeQuery(`
            SELECT cs.*, c.course_name, c.course_code
            FROM class_schedule cs
            JOIN courses c ON cs.course_id = c.id
            WHERE cs.faculty_id = (SELECT id FROM faculty WHERE user_id = ?)
            AND cs.is_active = true
            ORDER BY FIELD(cs.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'), cs.start_time
        `, [req.user.id]);

        res.status(200).json({ success: true, data: schedule });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching schedule' });
    }
});

module.exports = router;