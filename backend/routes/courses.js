const express = require('express');
const router = express.Router();
const { auth, teacherAuth } = require('../middleware/auth');
const db = require('../config/database');

// Get all courses
router.get('/', auth, teacherAuth, async (req, res) => {
  try {
    console.log('Fetching courses for teacher_id:', req.user.id);
    const result = await db.query(
      'SELECT * FROM course WHERE teacher_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    console.log('Found courses:', result.rows.length);
    res.json({ courses: result.rows });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get course by ID
router.get('/:courseId', auth, teacherAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const result = await db.query(
      'SELECT * FROM course WHERE course_id = ? AND teacher_id = ?',
      [courseId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course: result.rows[0] });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create course
router.post('/', auth, teacherAuth, async (req, res) => {
  try {
    const { course_name, course_code } = req.body;

    if (!course_name || !course_code) {
      return res.status(400).json({ error: 'Course name and code are required' });
    }

    const result = await db.query(
      'INSERT INTO course (course_name, course_code, teacher_id) VALUES (?, ?, ?)',
      [course_name, course_code, req.user.id]
    );

    const courseResult = await db.query(
      'SELECT * FROM course WHERE course_id = ?',
      [result.insertId]
    );

    res.status(201).json({ course: courseResult.rows[0] });
  } catch (error) {
    if (error.code === '23505' || error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update course
router.put('/:courseId', auth, teacherAuth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const { course_name, course_code } = req.body;

    const result = await db.query(
      'UPDATE course SET course_name = ?, course_code = ? WHERE course_id = ? AND teacher_id = ?',
      [course_name, course_code, courseId, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const courseResult = await db.query(
      'SELECT * FROM course WHERE course_id = ?',
      [courseId]
    );

    res.json({ course: courseResult.rows[0] });
  } catch (error) {
    if (error.code === '23505' || error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete course
router.delete('/:courseId', auth, teacherAuth, async (req, res) => {
  try {
    const { courseId } = req.params;

    await db.query(
      'DELETE FROM course WHERE course_id = ? AND teacher_id = ?',
      [courseId, req.user.id]
    );

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

