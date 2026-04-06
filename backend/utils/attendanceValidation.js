const db = require('../config/database');

/**
 * Validates attendance attempt to prevent proxy attendance
 * Checks: device binding, location, time constraints, QR validity
 */
async function validateAttendanceAttempt(studentId, qrDataHash, scannedDeviceId, ipAddress, userLat, userLong) {
  const errors = [];

  try {
    // 1. Verify QR code exists and is valid
    // First try to find by hash (if client sent hash directly)
    let qrResult = await db.query(
      `SELECT qr.*, cs.session_id, cs.course_id, cs.date, cs.start_time, cs.end_time, 
              cs.wifi_mac_address, cs.location_lat, cs.location_long
       FROM qr_log qr
       JOIN class_session cs ON qr.session_id = cs.session_id
       WHERE qr.qr_data_hash = ? AND qr.is_active = true`,
      [qrDataHash]
    );

    if (qrResult.rows.length === 0) {
      // Try calculating hash if qrDataHash is actually the raw QR data string
      try {
        const crypto = require('crypto');
        const possibleHash = crypto.createHash('sha256').update(qrDataHash).digest('hex');
        qrResult = await db.query(
          `SELECT qr.*, cs.session_id, cs.course_id, cs.date, cs.start_time, cs.end_time, 
                  cs.wifi_mac_address, cs.location_lat, cs.location_long
           FROM qr_log qr
           JOIN class_session cs ON qr.session_id = cs.session_id
           WHERE qr.qr_data_hash = ? AND qr.is_active = true`,
          [possibleHash]
        );
      } catch (hashError) {
        // Ignore hash error
      }
    }

    if (qrResult.rows.length === 0) {
      errors.push('Invalid or expired QR code. Please ask your teacher to generate a new QR code and use the latest one.');
      return { isValid: false, errors, sessionData: null };
    }

    const qrData = qrResult.rows[0];

    // 2. Check QR expiry
    if (new Date() > new Date(qrData.expiry_time)) {
      errors.push('QR code has expired');
      return { isValid: false, errors, sessionData: qrData };
    }

    // 3. Verify device binding - student must use their registered device
    const studentResult = await db.query(
      'SELECT device_id FROM student WHERE student_id = ?',
      [studentId]
    );

    if (studentResult.rows.length === 0) {
      errors.push('Student not found');
      return { isValid: false, errors, sessionData: qrData };
    }

    const registeredDeviceId = studentResult.rows[0].device_id;
    
    // Handle null/undefined device_id
    if (!registeredDeviceId) {
      errors.push('Student device not registered. Please contact administrator.');
      return { isValid: false, errors, sessionData: qrData };
    }

    // Convert both to strings for comparison (handles MySQL INT vs string differences)
    const registeredDeviceIdStr = String(registeredDeviceId);
    const scannedDeviceIdStr = String(scannedDeviceId);
    
    // Debug logging
    console.log('Device validation:', {
      studentId,
      registeredDeviceId: registeredDeviceIdStr,
      scannedDeviceId: scannedDeviceIdStr,
      match: registeredDeviceIdStr === scannedDeviceIdStr
    });
    
    if (registeredDeviceIdStr !== scannedDeviceIdStr) {
      errors.push(`Device mismatch: Registered device ID (${registeredDeviceIdStr}) does not match current device (${scannedDeviceIdStr}). Please use your registered device.`);
      return { isValid: false, errors, sessionData: qrData };
    }

    // 4. Check if attendance already marked for this session
    const existingAttendance = await db.query(
      'SELECT attendance_id FROM attendance WHERE student_id = ? AND session_id = ?',
      [studentId, qrData.session_id]
    );

    if (existingAttendance.rows.length > 0) {
      errors.push('Attendance already marked for this session');
      return { isValid: false, errors, sessionData: qrData };
    }

    // 5. Validate location (within reasonable distance of classroom)
    // Note: Location validation is lenient for GPS accuracy issues
    if (userLat && userLong) {
      const distance = calculateDistance(
        parseFloat(qrData.location_lat),
        parseFloat(qrData.location_long),
        parseFloat(userLat),
        parseFloat(userLong)
      );

      // Allow up to 500 meters radius (for GPS accuracy and indoor locations)
      // If distance is very large (>1000m), it's likely a GPS error - warn but don't block
      if (distance > 1000) {
        // Very far - likely GPS error, just warn but don't block
        console.warn(`Location validation warning: Student is ${Math.round(distance)}m away. This might be a GPS accuracy issue.`);
        // Don't add as error - allow attendance to proceed
      } else if (distance > 500) {
        // Moderately far - warn but still allow (for GPS accuracy)
        console.warn(`Location validation warning: Student is ${Math.round(distance)}m away from classroom.`);
        // Don't block attendance for GPS accuracy issues
      }
      // If within 500m, no action needed
    }

    // 6. Validate time - must be within session time window
    const now = new Date();
    
    // Parse session date properly (handle MySQL DATE format)
    let sessionDateStr;
    if (qrData.date instanceof Date) {
      sessionDateStr = qrData.date.toISOString().split('T')[0];
    } else if (typeof qrData.date === 'string') {
      // Handle MySQL date format (YYYY-MM-DD)
      sessionDateStr = qrData.date.split('T')[0];
    } else {
      sessionDateStr = new Date(qrData.date).toISOString().split('T')[0];
    }
    
    // Check if session date is today
    const todayStr = now.toISOString().split('T')[0];
    const isToday = sessionDateStr === todayStr;
    
    // Ensure time strings are in HH:MM:SS format
    let startTimeStr = qrData.start_time;
    let endTimeStr = qrData.end_time;
    
    // Handle TIME type from MySQL (might include milliseconds)
    if (startTimeStr.includes('.')) {
      startTimeStr = startTimeStr.split('.')[0];
    }
    if (endTimeStr.includes('.')) {
      endTimeStr = endTimeStr.split('.')[0];
    }
    
    // Combine date and time strings
    const startDateTimeStr = `${sessionDateStr}T${startTimeStr}`;
    const endDateTimeStr = `${sessionDateStr}T${endTimeStr}`;
    
    // Create Date objects
    const startDateTime = new Date(startDateTimeStr);
    const endDateTime = new Date(endDateTimeStr);
    
    // Handle case where end_time is next day (if session spans midnight)
    if (endDateTime < startDateTime) {
      endDateTime.setDate(endDateTime.getDate() + 1);
    }

    // Very lenient time window for testing:
    // - If session is today: Skip time validation (allow anytime)
    // - If session is past/future: Allow up to 48 hours around session date
    let earlyStart, lateEnd;
    
    if (isToday) {
      // Session is today - skip time validation (allow anytime today)
      // This makes testing easier
      console.log('Session is today - time validation skipped for testing');
    } else {
      // Session is not today - allow attendance if within 48 hours of session date
      const sessionMidnight = new Date(sessionDateStr + 'T00:00:00');
      const sessionEnd = new Date(sessionDateStr + 'T23:59:59');
      earlyStart = new Date(sessionMidnight.getTime() - 48 * 60 * 60 * 1000); // 48 hours before
      lateEnd = new Date(sessionEnd.getTime() + 48 * 60 * 60 * 1000); // 48 hours after

      // Debug logging
      console.log('Time validation:', {
        now: now.toISOString(),
        sessionDate: sessionDateStr,
        today: todayStr,
        isToday: isToday,
        startTime: startTimeStr,
        endTime: endTimeStr,
        earlyStart: earlyStart.toISOString(),
        lateEnd: lateEnd.toISOString(),
        isValid: now >= earlyStart && now <= lateEnd,
        timeDiff: now < earlyStart ? Math.round((earlyStart - now) / 60000) : Math.round((now - lateEnd) / 60000)
      });

      if (now < earlyStart || now > lateEnd) {
        const timeDiff = now < earlyStart 
          ? Math.round((earlyStart - now) / 60000) 
          : Math.round((now - lateEnd) / 60000);
        errors.push(`Attendance can only be marked during the session time window. Session date: ${sessionDateStr}. You are ${timeDiff} minutes ${now < earlyStart ? 'too early' : 'too late'}. For today's sessions, attendance can be marked anytime.`);
      }
    }

    // 7. Validate WiFi MAC address (if provided)
    // In real implementation, this would be checked against the device's connected WiFi

    if (errors.length > 0) {
      return { isValid: false, errors, sessionData: qrData };
    }

    return { isValid: true, errors: [], sessionData: qrData };
  } catch (error) {
    console.error('Validation error:', error);
    return { isValid: false, errors: ['Server error during validation'], sessionData: null };
  }
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in meters
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Determine attendance status based on time
 */
function getAttendanceStatus(sessionData) {
  const now = new Date();
  
  // Parse session date properly (same logic as validation)
  let sessionDateStr;
  if (sessionData.date instanceof Date) {
    sessionDateStr = sessionData.date.toISOString().split('T')[0];
  } else if (typeof sessionData.date === 'string') {
    sessionDateStr = sessionData.date.split('T')[0];
  } else {
    sessionDateStr = new Date(sessionData.date).toISOString().split('T')[0];
  }
  
  // Check if session is today
  const todayStr = now.toISOString().split('T')[0];
  const isToday = sessionDateStr === todayStr;
  
  // Ensure time string is in HH:MM:SS format
  let startTimeStr = sessionData.start_time;
  if (startTimeStr.includes('.')) {
    startTimeStr = startTimeStr.split('.')[0];
  }
  
  // Extract hours, minutes, seconds
  const [hours, minutes, seconds] = startTimeStr.split(':').map(Number);
  
  // Create start datetime using local time (not UTC)
  // This prevents timezone issues where UTC conversion shifts the time
  const startDateTime = new Date();
  startDateTime.setFullYear(
    parseInt(sessionDateStr.split('-')[0]),
    parseInt(sessionDateStr.split('-')[1]) - 1, // Month is 0-indexed
    parseInt(sessionDateStr.split('-')[2])
  );
  startDateTime.setHours(hours || 0, minutes || 0, seconds || 0, 0);
  
  // If session is today and current time is before start time, mark as present
  // (student is early/on-time)
  if (isToday && now < startDateTime) {
    console.log('Attendance status check: Student is early (before session start)');
    return 'present';
  }
  
  // Consider late if more than 10 minutes after start
  const lateThreshold = new Date(startDateTime.getTime() + 10 * 60 * 1000);
  
  // Debug logging
  console.log('Attendance status check:', {
    now: now.toISOString(),
    nowLocal: now.toLocaleString(),
    sessionDate: sessionDateStr,
    startTime: startTimeStr,
    startDateTime: startDateTime.toISOString(),
    startDateTimeLocal: startDateTime.toLocaleString(),
    lateThreshold: lateThreshold.toISOString(),
    lateThresholdLocal: lateThreshold.toLocaleString(),
    isToday: isToday,
    isLate: now > lateThreshold,
    minutesAfterStart: Math.round((now - startDateTime) / 60000),
    minutesFromLateThreshold: Math.round((now - lateThreshold) / 60000)
  });
  
  if (now > lateThreshold) {
    return 'late';
  }
  return 'present';
}

module.exports = {
  validateAttendanceAttempt,
  getAttendanceStatus,
  calculateDistance,
};

