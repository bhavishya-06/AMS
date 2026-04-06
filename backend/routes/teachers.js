const express = require('express');
const router = express.Router();
const { auth, teacherAuth } = require('../middleware/auth');
const db = require('../config/database');

// Get all teachers
router.get('/', auth, teacherAuth, async (req, res) => {
  try {
    const result = await db.query('SELECT teacher_id, name, email, created_at FROM teacher');
    res.json({ teachers: result.rows });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get teacher by ID
router.get('/:teacherId', auth, teacherAuth, async (req, res) => {
  try {
    const { teacherId } = req.params;
    const result = await db.query(
      'SELECT teacher_id, name, email, created_at FROM teacher WHERE teacher_id = ?',
      [teacherId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json({ teacher: result.rows[0] });
  } catch (error) {
    console.error('Get teacher error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get teacher's courses
router.get('/:teacherId/courses', auth, teacherAuth, async (req, res) => {
  try {
    const { teacherId } = req.params;
    const result = await db.query(
      'SELECT * FROM course WHERE teacher_id = ?',
      [teacherId]
    );
    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Get teacher courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get teacher's sessions
router.get('/:teacherId/sessions', auth, teacherAuth, async (req, res) => {
  try {
    const { teacherId } = req.params;
    const result = await db.query(
      `SELECT cs.*, c.course_name, c.course_code 
       FROM class_session cs 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE c.teacher_id = ?
       ORDER BY cs.date DESC, cs.start_time DESC`,
      [teacherId]
    );
    res.json({ sessions: result.rows });
  } catch (error) {
    console.error('Get teacher sessions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

