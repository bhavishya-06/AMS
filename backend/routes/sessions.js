const express = require('express');
const router = express.Router();
const { auth, teacherAuth } = require('../middleware/auth');
const db = require('../config/database');
const { validateSession } = require('../utils/validation');

// Get all sessions for teacher's courses
router.get('/', auth, teacherAuth, async (req, res) => {
  try {
    console.log('Fetching sessions for teacher_id:', req.user.id);
    const result = await db.query(
      `SELECT cs.*, c.course_name, c.course_code 
       FROM class_session cs 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE c.teacher_id = ?
       ORDER BY cs.date DESC, cs.start_time DESC`,
      [req.user.id]
    );
    console.log('Found sessions:', result.rows.length);
    res.json({ sessions: result.rows });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get session by ID
router.get('/:sessionId', auth, teacherAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = await db.query(
      `SELECT cs.*, c.course_name, c.course_code, c.teacher_id 
       FROM class_session cs 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE cs.session_id = ? AND c.teacher_id = ?`,
      [sessionId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({ session: result.rows[0] });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create session  
router.post('/', auth, teacherAuth, ...validateSession, async (req, res, next) => {
  try {
    console.log('=== CREATE SESSION START ===');
    console.log('Teacher ID:', req.user.id);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const {
      course_id,
      date,
      start_time,
      end_time,
      wifi_mac_address,
      location_lat,
      location_long,
    } = req.body;

    // Validate required fields are present (additional check)
    const missingFields = [];
    if (!course_id) missingFields.push('course_id');
    if (!date) missingFields.push('date');
    if (!start_time) missingFields.push('start_time');
    if (!end_time) missingFields.push('end_time');
    if (!wifi_mac_address) missingFields.push('wifi_mac_address');
    if (location_lat === undefined || location_lat === null) missingFields.push('location_lat');
    if (location_long === undefined || location_long === null) missingFields.push('location_long');

    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      return res.status(400).json({ 
        error: 'Missing required fields',
        missingFields: missingFields
      });
    }

    // Verify teacher owns the course
    const courseResult = await db.query(
      'SELECT teacher_id FROM course WHERE course_id = ?',
      [course_id]
    );

    if (courseResult.rows.length === 0) {
      console.error('Course not found:', course_id);
      return res.status(404).json({ error: 'Course not found' });
    }

    const courseTeacherId = courseResult.rows[0].teacher_id;
    const requestTeacherId = parseInt(req.user.id);
    console.log('Course teacher_id:', courseTeacherId, 'Request teacher_id:', requestTeacherId, 'Types:', typeof courseTeacherId, typeof requestTeacherId);

    // Compare as integers to avoid type mismatch
    if (parseInt(courseTeacherId) !== requestTeacherId) {
      console.error('Access denied: Course belongs to different teacher');
      return res.status(403).json({ error: 'Access denied. You can only create sessions for your own courses.' });
    }

    // Ensure time format is HH:MM:SS
    let formattedStartTime = start_time;
    let formattedEndTime = end_time;
    
    // If time is in HH:MM format, add :00
    if (formattedStartTime.length === 5) {
      formattedStartTime = formattedStartTime + ':00';
    }
    if (formattedEndTime.length === 5) {
      formattedEndTime = formattedEndTime + ':00';
    }

    console.log('Inserting session with data:', {
      course_id,
      date,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      wifi_mac_address,
      location_lat,
      location_long
    });

    const sessionResult = await db.query(
      `INSERT INTO class_session (course_id, date, start_time, end_time, wifi_mac_address, location_lat, location_long)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [parseInt(course_id), date, formattedStartTime, formattedEndTime, wifi_mac_address, parseFloat(location_lat), parseFloat(location_long)]
    );

    console.log('Session inserted with ID:', sessionResult.insertId);
    console.log('Session result:', sessionResult);

    if (!sessionResult.insertId) {
      console.error('No insertId returned from database');
      // Try to get the last inserted ID
      const lastIdResult = await db.query('SELECT LAST_INSERT_ID() as id', []);
      const lastId = lastIdResult.rows[0]?.id;
      console.log('Last insert ID:', lastId);
      
      if (!lastId) {
        return res.status(500).json({ error: 'Failed to create session: Could not retrieve session ID' });
      }
      
      const sessionData = await db.query(
        'SELECT * FROM class_session WHERE session_id = ?',
        [lastId]
      );
      
      if (sessionData.rows.length === 0) {
        console.error('Failed to retrieve created session');
        return res.status(500).json({ error: 'Session created but failed to retrieve data' });
      }
      
      return res.status(201).json({ session: sessionData.rows[0] });
    }

    const sessionData = await db.query(
      'SELECT * FROM class_session WHERE session_id = ?',
      [sessionResult.insertId]
    );

    if (sessionData.rows.length === 0) {
      console.error('Failed to retrieve created session');
      return res.status(500).json({ error: 'Session created but failed to retrieve data' });
    }

    console.log('=== CREATE SESSION SUCCESS ===');
    console.log('Session ID:', sessionData.rows[0].session_id);
    res.status(201).json({ session: sessionData.rows[0] });
  } catch (error) {
    console.error('=== CREATE SESSION ERROR ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error stack:', error.stack);
    
    // Check if it's a database error
    if (error.code) {
      console.error('Database error code:', error.code);
      if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_NO_REFERENCED_ROW') {
        return res.status(400).json({ error: 'Invalid course ID. Course does not exist.' });
      }
      if (error.code === 'ER_BAD_NULL_ERROR') {
        return res.status(400).json({ error: 'Missing required fields. Please fill all fields.' });
      }
      if (error.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD') {
        return res.status(400).json({ error: 'Invalid data format. Please check your input values.' });
      }
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError' || error.errors) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.errors || error.message 
      });
    }
    
    // Return detailed error in development
    res.status(500).json({ 
      error: error.message || 'Failed to create session',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Generate QR code for session
router.post('/:sessionId/generate-qr', auth, teacherAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    console.log('=== GENERATE QR START ===');
    console.log('Session ID:', sessionId);
    console.log('Teacher ID:', req.user.id);

    // Verify session belongs to teacher
    const sessionResult = await db.query(
      `SELECT cs.*, c.teacher_id 
       FROM class_session cs 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE cs.session_id = ? AND c.teacher_id = ?`,
      [parseInt(sessionId), parseInt(req.user.id)]
    );

    if (sessionResult.rows.length === 0) {
      console.error('Session not found or access denied:', sessionId);
      return res.status(404).json({ error: 'Session not found' });
    }

    // Deactivate old QR codes for this session
    await db.query('UPDATE qr_log SET is_active = false WHERE session_id = ?', [parseInt(sessionId)]);

    // Generate QR code data
    const qrcode = require('qrcode');
    const crypto = require('crypto');
    const qrData = {
      session_id: parseInt(sessionId),
      timestamp: new Date().toISOString(),
    };
    const qrDataString = JSON.stringify(qrData);
    const qrDataHash = crypto.createHash('sha256').update(qrDataString).digest('hex');

    // Set expiry time (e.g., 1 hour from now)
    const expiryTime = new Date();
    expiryTime.setHours(expiryTime.getHours() + 1);

    console.log('Inserting QR log with data:', {
      session_id: parseInt(sessionId),
      expiry_time: expiryTime,
      qr_data_hash: qrDataHash
    });

    // Store QR log
    const qrLogResult = await db.query(
      `INSERT INTO qr_log (session_id, expiry_time, qr_data_hash)
       VALUES (?, ?, ?)`,
      [parseInt(sessionId), expiryTime, qrDataHash]
    );

    console.log('QR log inserted with ID:', qrLogResult.insertId);

    let qrLogId = qrLogResult.insertId;
    if (!qrLogId) {
      // Try to get last insert ID
      const lastIdResult = await db.query('SELECT LAST_INSERT_ID() as id', []);
      qrLogId = lastIdResult.rows[0]?.id;
      console.log('Last insert ID:', qrLogId);
    }

    if (!qrLogId) {
      return res.status(500).json({ error: 'Failed to create QR log entry' });
    }

    const qrLogData = await db.query(
      'SELECT * FROM qr_log WHERE qr_id = ?',
      [qrLogId]
    );

    if (qrLogData.rows.length === 0) {
      return res.status(500).json({ error: 'Failed to retrieve QR log entry' });
    }

    // Generate QR code image
    console.log('Generating QR code image...');
    const qrCodeImage = await qrcode.toDataURL(qrDataString);
    console.log('QR code image generated (length:', qrCodeImage.length, 'chars)');

    console.log('=== GENERATE QR SUCCESS ===');
    const responseData = {
      qrCode: qrCodeImage,
      qrData: qrDataString,
      qrDataHash: qrDataHash,
      expiryTime: expiryTime.toISOString(),
      qrLog: qrLogData.rows[0],
    };
    
    console.log('Response data keys:', Object.keys(responseData));
    res.json(responseData);
  } catch (error) {
    console.error('=== GENERATE QR ERROR ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Error stack:', error.stack);
    
    // Check for specific error types
    if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_NO_REFERENCED_ROW') {
      return res.status(404).json({ error: 'Session not found in database.' });
    }
    
    res.status(500).json({ 
      error: error.message || 'Failed to generate QR code',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get attendance for a session
router.get('/:sessionId/attendance', auth, teacherAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Verify session belongs to teacher
    const sessionResult = await db.query(
      `SELECT cs.*, c.teacher_id 
       FROM class_session cs 
       JOIN course c ON cs.course_id = c.course_id 
       WHERE cs.session_id = ? AND c.teacher_id = ?`,
      [sessionId, req.user.id]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const result = await db.query(
      `SELECT a.*, s.name, s.roll_number, s.email 
       FROM attendance a 
       JOIN student s ON a.student_id = s.student_id 
       WHERE a.session_id = ?
       ORDER BY a.timestamp ASC`,
      [sessionId]
    );

    res.json({ attendance: result.rows });
  } catch (error) {
    console.error('Get session attendance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Error handler for this route (must be last)
// This should only catch errors that weren't handled by individual route handlers
router.use((err, req, res, next) => {
  // Only handle if response hasn't been sent
  if (res.headersSent) {
    return next(err);
  }
  
  console.error('=== UNHANDLED ERROR IN SESSIONS ROUTE ===');
  console.error('Error:', err);
  console.error('Error stack:', err.stack);
  console.error('Request path:', req.path);
  console.error('Request method:', req.method);
  
  res.status(err.status || 500).json({ 
    error: err.message || 'Server error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

module.exports = router;

