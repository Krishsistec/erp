const express = require('express');
const { protect, authorize, biometricAuth } = require('../middleware/auth');
const { executeQuery } = require('../config/database');
const { generateSessionCode } = require('../config/auth');

const router = express.Router();

// @desc    Get attendance records for student
// @route   GET /api/attendance/student
// @access  Private (Student)
router.get('/student', protect, authorize('student'), async (req, res) => {
    try {
        const attendance = await executeQuery(`
            SELECT a.*, ats.session_date, cs.start_time, cs.end_time, c.course_name, c.course_code
            FROM attendance a
            JOIN attendance_sessions ats ON a.session_id = ats.id
            JOIN class_schedule cs ON ats.schedule_id = cs.id
            JOIN courses c ON cs.course_id = c.id
            WHERE a.student_id = (SELECT id FROM students WHERE user_id = ?)
            ORDER BY ats.session_date DESC, cs.start_time DESC
            LIMIT 50
        `, [req.user.id]);

        res.status(200).json({
            success: true,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching attendance' });
    }
});

// @desc    Mark attendance with biometric
// @route   POST /api/attendance/mark
// @access  Private (Student)
router.post('/mark', protect, authorize('student'), biometricAuth, async (req, res) => {
    try {
        const studentId = req.user.id;
        const sessionId = req.attendanceSession.id;
        
        // Check if already marked
        const existing = await executeQuery(
            'SELECT id FROM attendance WHERE session_id = ? AND student_id = (SELECT id FROM students WHERE user_id = ?)',
            [sessionId, studentId]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Attendance already marked for this session'
            });
        }

        // Mark attendance
        await executeQuery(
            'INSERT INTO attendance (session_id, student_id, status, biometric_verified) VALUES (?, (SELECT id FROM students WHERE user_id = ?), ?, true)',
            [sessionId, studentId, 'present']
        );

        res.status(200).json({
            success: true,
            message: 'Attendance marked successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error marking attendance' });
    }
});

// @desc    Start attendance session (Faculty)
// @route   POST /api/attendance/start-session
// @access  Private (Faculty)
router.post('/start-session', protect, authorize('faculty'), async (req, res) => {
    try {
        const { scheduleId } = req.body;
        const facultyId = req.user.id;
        const sessionCode = generateSessionCode();

        const result = await executeQuery(`
            INSERT INTO attendance_sessions (schedule_id, session_date, start_time, session_code, created_by)
            VALUES (?, CURDATE(), CURRENT_TIMESTAMP, ?, (SELECT id FROM faculty WHERE user_id = ?))
        `, [scheduleId, sessionCode, facultyId]);

        res.status(201).json({
            success: true,
            data: {
                sessionId: result.insertId,
                sessionCode,
                message: 'Attendance session started successfully'
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error starting attendance session' });
    }
});

module.exports = router;