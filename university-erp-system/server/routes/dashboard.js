const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { executeQuery } = require('../config/database');

const router = express.Router();

// @desc    Get dashboard data for student
// @route   GET /api/dashboard/student
// @access  Private (Student only)
router.get('/student', protect, authorize('student'), async (req, res) => {
    try {
        const studentId = req.user.id;

        // Get basic student info
        const studentInfo = await executeQuery(`
            SELECT s.*, u.email, u.last_login 
            FROM students s 
            JOIN users u ON s.user_id = u.id 
            WHERE s.user_id = ?
        `, [studentId]);

        // Get attendance summary
        const attendanceSummary = await executeQuery(`
            SELECT 
                COUNT(a.id) as total_classes,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
                ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 2) as attendance_percentage
            FROM attendance a
            JOIN attendance_sessions s ON a.session_id = s.id
            WHERE a.student_id = (SELECT id FROM students WHERE user_id = ?)
            AND s.session_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `, [studentId]);

        // Get upcoming classes (today)
        const upcomingClasses = await executeQuery(`
            SELECT cs.*, c.course_name, c.course_code, f.first_name, f.last_name
            FROM class_schedule cs
            JOIN courses c ON cs.course_id = c.id
            JOIN faculty f ON cs.faculty_id = f.id
            WHERE cs.day_of_week = DAYNAME(CURDATE())
            AND cs.semester = (SELECT semester FROM students WHERE user_id = ?)
            AND cs.is_active = true
            ORDER BY cs.start_time
        `, [studentId]);

        // Get recent results
        const recentResults = await executeQuery(`
            SELECT r.*, e.exam_name, e.total_marks, c.course_name, c.course_code
            FROM results r
            JOIN exams e ON r.exam_id = e.id
            JOIN courses c ON e.course_id = c.id
            WHERE r.student_id = (SELECT id FROM students WHERE user_id = ?)
            AND r.is_published = true
            ORDER BY r.graded_at DESC
            LIMIT 5
        `, [studentId]);

        // Get fee status
        const feeStatus = await executeQuery(`
            SELECT fs.*, COALESCE(SUM(fp.amount_paid), 0) as total_paid
            FROM fee_structure fs
            LEFT JOIN fee_payments fp ON fs.id = fp.fee_structure_id AND fp.student_id = (SELECT id FROM students WHERE user_id = ?)
            WHERE fs.course = (SELECT course FROM students WHERE user_id = ?)
            AND fs.semester = (SELECT semester FROM students WHERE user_id = ?)
            AND fs.academic_year = '2024-25'
            GROUP BY fs.id
        `, [studentId, studentId, studentId]);

        res.status(200).json({
            success: true,
            data: {
                studentInfo: studentInfo[0],
                attendanceSummary: attendanceSummary[0] || { total_classes: 0, present_count: 0, attendance_percentage: 0 },
                upcomingClasses,
                recentResults,
                feeStatus: feeStatus[0] || null
            }
        });

    } catch (error) {
        console.error('Student dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data'
        });
    }
});

// @desc    Get dashboard data for faculty
// @route   GET /api/dashboard/faculty
// @access  Private (Faculty only)
router.get('/faculty', protect, authorize('faculty'), async (req, res) => {
    try {
        const facultyId = req.user.id;

        // Get basic faculty info
        const facultyInfo = await executeQuery(`
            SELECT f.*, u.email, u.last_login 
            FROM faculty f 
            JOIN users u ON f.user_id = u.id 
            WHERE f.user_id = ?
        `, [facultyId]);

        // Get today's classes
        const todayClasses = await executeQuery(`
            SELECT cs.*, c.course_name, c.course_code
            FROM class_schedule cs
            JOIN courses c ON cs.course_id = c.id
            WHERE cs.faculty_id = (SELECT id FROM faculty WHERE user_id = ?)
            AND cs.day_of_week = DAYNAME(CURDATE())
            AND cs.is_active = true
            ORDER BY cs.start_time
        `, [facultyId]);

        // Get active attendance sessions
        const activeSessions = await executeQuery(`
            SELECT ats.*, cs.start_time, cs.end_time, c.course_name, c.course_code
            FROM attendance_sessions ats
            JOIN class_schedule cs ON ats.schedule_id = cs.id
            JOIN courses c ON cs.course_id = c.id
            WHERE ats.created_by = (SELECT id FROM faculty WHERE user_id = ?)
            AND ats.session_date = CURDATE()
            AND ats.is_active = true
            ORDER BY ats.start_time DESC
        `, [facultyId]);

        // Get courses taught
        const coursesTaught = await executeQuery(`
            SELECT DISTINCT c.course_name, c.course_code, cs.semester, cs.batch_year
            FROM courses c
            JOIN class_schedule cs ON c.id = cs.course_id
            WHERE cs.faculty_id = (SELECT id FROM faculty WHERE user_id = ?)
            AND cs.is_active = true
        `, [facultyId]);

        // Get pending result submissions
        const pendingResults = await executeQuery(`
            SELECT e.*, c.course_name, c.course_code, COUNT(r.id) as submitted_results,
                   (SELECT COUNT(*) FROM students s WHERE s.course = c.course_code AND s.semester = e.semester) as total_students
            FROM exams e
            JOIN courses c ON e.course_id = c.id
            LEFT JOIN results r ON e.id = r.exam_id AND r.is_published = true
            WHERE e.course_id IN (
                SELECT DISTINCT cs.course_id 
                FROM class_schedule cs 
                WHERE cs.faculty_id = (SELECT id FROM faculty WHERE user_id = ?)
            )
            AND e.exam_date <= CURDATE()
            GROUP BY e.id
            HAVING submitted_results < total_students
            ORDER BY e.exam_date DESC
            LIMIT 5
        `, [facultyId]);

        res.status(200).json({
            success: true,
            data: {
                facultyInfo: facultyInfo[0],
                todayClasses,
                activeSessions,
                coursesTaught,
                pendingResults
            }
        });

    } catch (error) {
        console.error('Faculty dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data'
        });
    }
});

// @desc    Get dashboard data for admin
// @route   GET /api/dashboard/admin
// @access  Private (Admin only)
router.get('/admin', protect, authorize('admin'), async (req, res) => {
    try {
        // Get system statistics
        const totalUsers = await executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = true');
        const totalStudents = await executeQuery('SELECT COUNT(*) as count FROM students');
        const totalFaculty = await executeQuery('SELECT COUNT(*) as count FROM faculty');
        const totalCourses = await executeQuery('SELECT COUNT(*) as count FROM courses');

        // Get today's attendance statistics
        const todayAttendance = await executeQuery(`
            SELECT 
                COUNT(DISTINCT a.student_id) as present_students,
                COUNT(DISTINCT ats.id) as total_sessions
            FROM attendance_sessions ats
            LEFT JOIN attendance a ON ats.id = a.session_id AND a.status = 'present'
            WHERE ats.session_date = CURDATE()
        `);

        // Get recent activities
        const recentActivities = await executeQuery(`
            SELECT 
                'login' as activity_type,
                CONCAT(COALESCE(s.first_name, f.first_name), ' ', COALESCE(s.last_name, f.last_name)) as user_name,
                u.role,
                u.last_login as activity_time
            FROM users u
            LEFT JOIN students s ON u.id = s.user_id
            LEFT JOIN faculty f ON u.id = f.user_id
            WHERE u.last_login IS NOT NULL
            ORDER BY u.last_login DESC
            LIMIT 10
        `);

        // Get fee collection summary
        const feeCollection = await executeQuery(`
            SELECT 
                SUM(amount_paid) as total_collected,
                COUNT(DISTINCT student_id) as students_paid
            FROM fee_payments
            WHERE payment_status = 'completed'
            AND MONTH(payment_date) = MONTH(CURDATE())
            AND YEAR(payment_date) = YEAR(CURDATE())
        `);

        res.status(200).json({
            success: true,
            data: {
                statistics: {
                    totalUsers: totalUsers[0].count,
                    totalStudents: totalStudents[0].count,
                    totalFaculty: totalFaculty[0].count,
                    totalCourses: totalCourses[0].count
                },
                todayAttendance: todayAttendance[0],
                recentActivities,
                feeCollection: feeCollection[0] || { total_collected: 0, students_paid: 0 }
            }
        });

    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data'
        });
    }
});

module.exports = router;