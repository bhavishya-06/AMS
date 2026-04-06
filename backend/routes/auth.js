const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { validateTeacherLogin, validateStudentLogin } = require('../utils/validation');
const { auth } = require('../middleware/auth');

// Teacher Login
router.post('/teacher/login', validateTeacherLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Teacher login attempt:', { email, passwordLength: password?.length });

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await db.query(
      'SELECT teacher_id, name, email, password_hash FROM teacher WHERE email = ?',
      [email]
    );

    console.log('Teacher query result:', { found: result.rows.length > 0, teacherId: result.rows[0]?.teacher_id });

    if (result.rows.length === 0) {
      console.log('Teacher not found with email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const teacher = result.rows[0];
    
    if (!teacher.password_hash) {
      console.error('Teacher has no password hash:', teacher.teacher_id);
      return res.status(500).json({ error: 'Account configuration error' });
    }

    const isValidPassword = await bcrypt.compare(password, teacher.password_hash);
    console.log('Password validation:', { isValid: isValidPassword });

    if (!isValidPassword) {
      console.log('Invalid password for teacher:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: teacher.teacher_id, role: 'teacher' },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('Teacher login successful:', { teacherId: teacher.teacher_id, name: teacher.name });

    res.json({
      token,
      user: {
        id: teacher.teacher_id,
        name: teacher.name,
        email: teacher.email,
        role: 'teacher',
      },
    });
  } catch (error) {
    console.error('Teacher login error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error', details: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
});

// Student Login
router.post('/student/login', validateStudentLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Student login attempt:', { email, passwordLength: password?.length });

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const studentResult = await db.query(
      'SELECT * FROM student WHERE email = ?',
      [email]
    );

    console.log('Student query result:', { found: studentResult.rows.length > 0, studentId: studentResult.rows[0]?.student_id });

    if (studentResult.rows.length === 0) {
      console.log('Student not found with email:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const student = studentResult.rows[0];
    
    if (!student.password_hash) {
      console.error('Student has no password hash:', student.student_id);
      return res.status(500).json({ error: 'Account configuration error' });
    }

    const isValidPassword = await bcrypt.compare(password, student.password_hash);
    console.log('Password validation:', { isValid: isValidPassword });

    if (!isValidPassword) {
      console.log('Invalid password for student:', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Fetch device info separately (to prevent login failure if device is missing)
    let deviceInfo = { device_type: null, os_version: null };
    if (student.device_id) {
      try {
        const deviceResult = await db.query(
          'SELECT device_type, os_version FROM device WHERE device_id = ?',
          [student.device_id]
        );
        if (deviceResult.rows.length > 0) {
          deviceInfo = deviceResult.rows[0];
        }
      } catch (deviceError) {
        console.log('Device not found for student:', student.device_id);
      }
    }

    const token = jwt.sign(
      { id: student.student_id, role: 'student', deviceId: student.device_id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('Student login successful:', { studentId: student.student_id, name: student.name });

    res.json({
      token,
      user: {
        id: student.student_id,
        name: student.name,
        email: student.email,
        roll_number: student.roll_number,
        device_id: student.device_id,
        device_type: deviceInfo.device_type,
        os_version: deviceInfo.os_version,
        role: 'student',
      },
    });
  } catch (error) {
    console.error('Student login error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Server error', details: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    if (req.user.role === 'teacher') {
      const teacherResult = await db.query(
        'SELECT teacher_id, name, email FROM teacher WHERE teacher_id = ?',
        [req.user.id]
      );

      if (teacherResult.rows.length === 0) {
        return res.status(404).json({ error: 'Teacher not found' });
      }

      res.json({
        user: { ...teacherResult.rows[0], role: 'teacher' },
      });
    } else {
      const studentResult = await db.query(
        'SELECT * FROM student WHERE student_id = ?',
        [req.user.id]
      );

      if (studentResult.rows.length === 0) {
        return res.status(404).json({ error: 'Student not found' });
      }

      const student = studentResult.rows[0];

      // Fetch device info separately
      let deviceInfo = { device_type: null, os_version: null };
      if (student.device_id) {
        try {
          const deviceResult = await db.query(
            'SELECT device_type, os_version FROM device WHERE device_id = ?',
            [student.device_id]
          );
          if (deviceResult.rows.length > 0) {
            deviceInfo = deviceResult.rows[0];
          }
        } catch (deviceError) {
          console.log('Device not found for student:', student.device_id);
        }
      }

      res.json({
        user: {
          ...student,
          device_type: deviceInfo.device_type,
          os_version: deviceInfo.os_version,
          role: 'student',
        },
      });
    }
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

