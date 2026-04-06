const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error('Validation errors:', errors.array());
      return res.status(400).json({ 
        error: 'Validation failed',
        errors: errors.array() 
      });
    }
    next();
  } catch (error) {
    console.error('Validation middleware error:', error);
    return res.status(500).json({ error: 'Validation error occurred' });
  }
};

const validateTeacherLogin = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors,
];

const validateStudentLogin = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors,
];

const validateSession = [
  body('course_id')
    .notEmpty().withMessage('Course ID is required')
    .custom((value) => {
      const num = parseInt(value);
      if (isNaN(num) || num <= 0) {
        throw new Error('Valid course ID required');
      }
      return true;
    }),
  body('date').notEmpty().withMessage('Date is required'),
  body('start_time').notEmpty().withMessage('Start time is required'),
  body('end_time').notEmpty().withMessage('End time is required'),
  body('wifi_mac_address').notEmpty().withMessage('WiFi MAC address required'),
  body('location_lat')
    .notEmpty().withMessage('Latitude is required')
    .custom((value) => {
      const num = parseFloat(value);
      if (isNaN(num)) {
        throw new Error('Latitude must be a valid number');
      }
      return true;
    }),
  body('location_long')
    .notEmpty().withMessage('Longitude is required')
    .custom((value) => {
      const num = parseFloat(value);
      if (isNaN(num)) {
        throw new Error('Longitude must be a valid number');
      }
      return true;
    }),
  handleValidationErrors,
];

const validateAttendance = [
  body('qr_data_hash').notEmpty().withMessage('QR code data required'),
  handleValidationErrors,
];

module.exports = {
  validateTeacherLogin,
  validateStudentLogin,
  validateSession,
  validateAttendance,
};

