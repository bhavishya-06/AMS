const express = require('express');
const router = express.Router();
const { auth, studentAuth } = require('../middleware/auth');
const db = require('../config/database');
const { validateAttendance } = require('../utils/validation');
const { validateAttendanceAttempt, getAttendanceStatus } = require('../utils/attendanceValidation');

// Mark attendance (Student only)
router.post('/mark', auth, studentAuth, validateAttendance, async (req, res) => {
  try {
    const { qr_data_hash, ip_address, user_lat, user_long } = req.body;
    const studentId = req.user.id;
    const scannedDeviceId = req.user.deviceId;

    // Handle case where deviceId might be null/undefined
    if (!scannedDeviceId) {
      return res.status(400).json({
        error: 'Device ID not found. Please log out and log in again.',
      });
    }

    // Calculate hash if qr_data_hash is actually the QR data string
    let qrDataHash = qr_data_hash;
    try {
      // Try to parse as JSON - if successful, it's the QR data string, not hash
      JSON.parse(qr_data_hash);
      // If parsing succeeds, calculate hash from the string
      const crypto = require('crypto');
      qrDataHash = crypto.createHash('sha256').update(qr_data_hash).digest('hex');
    } catch (parseError) {
      // If parsing fails, assume it's already a hash and use directly
      qrDataHash = qr_data_hash;
    }

    // Validate attendance attempt
    const validation = await validateAttendanceAttempt(
      studentId,
      qrDataHash,
      scannedDeviceId,
      ip_address,
      user_lat,
      user_long
    );

    if (!validation.isValid) {
      return res.status(400).json({
        error: 'Attendance validation failed',
        details: validation.errors,
      });
    }

    const sessionData = validation.sessionData;
    const status = getAttendanceStatus(sessionData);

    // Get QR log ID using the validated hash
    const qrResult = await db.query(
      'SELECT qr_id FROM qr_log WHERE qr_data_hash = ?',
      [qrDataHash]
    );

    const qrId = qrResult.rows.length > 0 ? qrResult.rows[0].qr_id : null;

    // Record attendance
    const attendanceResult = await db.query(
      `INSERT INTO attendance (student_id, session_id, status, ip_address, scanned_device_id, qr_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [studentId, sessionData.session_id, status, ip_address, scannedDeviceId, qrId]
    );

    // Fetch the inserted attendance record
    const attendanceData = await db.query(
      'SELECT * FROM attendance WHERE attendance_id = ?',
      [attendanceResult.insertId]
    );

    res.status(201).json({
      message: 'Attendance marked successfully',
      attendance: attendanceData.rows[0],
      status: status,
    });
  } catch (error) {
    if (error.code === '23505') {
      // Unique violation - already marked
      return res.status(400).json({ error: 'Attendance already marked for this session' });
    }
    console.error('Mark attendance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get student's attendance records
router.get('/my-attendance', auth, studentAuth, async (req, res) => {
  try {
    const studentId = req.user.id;
    const { limit = 50, offset = 0 } = req.query;

    const result = await db.query(
      `SELECT a.*, cs.date, cs.start_time, cs.end_time, c.course_name, c.course_code 
       FROM attendance a 
       JOIN class_session cs ON a.session_id = cs.session_id 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE a.student_id = ? 
       ORDER BY a.timestamp DESC 
       LIMIT ? OFFSET ?`,
      [studentId, parseInt(limit), parseInt(offset)]
    );

    // Get total count
    const countResult = await db.query(
      'SELECT COUNT(*) as total FROM attendance WHERE student_id = ?',
      [studentId]
    );

    res.json({
      attendance: result.rows,
      total: parseInt(countResult.rows[0].total),
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get attendance statistics for student
router.get('/my-statistics', auth, studentAuth, async (req, res) => {
  try {
    const studentId = req.user.id;

    const result = await db.query(
      `SELECT 
        COUNT(*) as total_sessions,
        COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present,
        COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late,
        COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent
       FROM attendance a
       WHERE a.student_id = ?`,
      [studentId]
    );

    const stats = result.rows[0];
    const attendanceRate = stats.total_sessions > 0 
      ? ((parseInt(stats.present) + parseInt(stats.late)) / parseInt(stats.total_sessions) * 100).toFixed(2)
      : 0;

    res.json({
      ...stats,
      attendance_rate: parseFloat(attendanceRate),
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get attendance for a specific session (Student view)
router.get('/session/:sessionId', auth, studentAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const studentId = req.user.id;

    const result = await db.query(
      `SELECT a.*, cs.date, cs.start_time, cs.end_time, c.course_name, c.course_code 
       FROM attendance a 
       JOIN class_session cs ON a.session_id = cs.session_id 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE a.student_id = ? AND a.session_id = ?`,
      [studentId, sessionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json({ attendance: result.rows[0] });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

