const express = require('express');
const router = express.Router();
const { auth, studentAuth } = require('../middleware/auth');
const db = require('../config/database');

// Get all students
router.get('/', auth, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT student_id, name, roll_number, email, device_id, created_at FROM student'
    );
    res.json({ students: result.rows });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get student by ID
router.get('/:studentId', auth, async (req, res) => {
  try {
    const { studentId } = req.params;
    const result = await db.query(
      'SELECT student_id, name, roll_number, email, device_id, created_at FROM student WHERE student_id = ?',
      [studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ student: result.rows[0] });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get student's attendance records
router.get('/:studentId/attendance', auth, async (req, res) => {
  try {
    const { studentId } = req.params;
    const result = await db.query(
      `SELECT a.*, cs.date, cs.start_time, cs.end_time, c.course_name, c.course_code 
       FROM attendance a 
       JOIN class_session cs ON a.session_id = cs.session_id 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE a.student_id = ?
       ORDER BY a.timestamp DESC`,
      [studentId]
    );
    res.json({ attendance: result.rows });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

