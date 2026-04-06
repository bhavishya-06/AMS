const bcrypt = require('bcryptjs');
const db = require('../backend/config/database');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  try {
    console.log('Initializing database...');

    // Read and execute schema
    const schemaSQL = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = schemaSQL.split(';').filter(s => s.trim().length > 0);
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await db.query(statement);
        } catch (err) {
          // Ignore errors for DROP statements if tables don't exist
          if (!err.message.includes("doesn't exist") && !err.message.includes("Unknown table")) {
            throw err;
          }
        }
      }
    }
    
    console.log('✓ Schema created successfully');

    // Create default admin teacher
    const teacherPassword = await bcrypt.hash('teacher123', 10);
    try {
      const teacherResult = await db.query(
        `INSERT INTO teacher (name, email, password_hash) 
         VALUES (?, ?, ?)`,
        ['Admin Teacher', 'admin@university.edu', teacherPassword]
      );
      console.log('✓ Default teacher created (admin@university.edu / teacher123)');
    } catch (err) {
      if (err.code === '23505' || err.code === 'ER_DUP_ENTRY') {
        console.log('✓ Default teacher already exists');
      } else {
        throw err;
      }
    }

    // Create sample device
    let deviceId;
    try {
      const deviceResult = await db.query(
        `INSERT INTO device (device_type, os_version) 
         VALUES (?, ?)`,
        ['Sample Device', '1.0']
      );
      // Get the insertId from the result
      deviceId = deviceResult.insertId;
      if (!deviceId) {
        const insertIdResult = await db.query('SELECT LAST_INSERT_ID() as id');
        deviceId = insertIdResult.rows[0]?.id;
      }
    } catch (err) {
      // Get existing device if insert fails
      const existingDevice = await db.query('SELECT device_id FROM device LIMIT 1');
      deviceId = existingDevice.rows[0]?.device_id;
      if (!deviceId) {
        throw new Error('Could not create or find device');
      }
    }

    // Create sample student
    const studentPassword = await bcrypt.hash('student123', 10);
    try {
      await db.query(
        `INSERT INTO student (name, roll_number, email, password_hash, device_id) 
         VALUES (?, ?, ?, ?, ?)`,
        ['Sample Student', 'ROLL001', 'student@university.edu', studentPassword, deviceId]
      );
      console.log('✓ Default student created (student@university.edu / student123)');
    } catch (err) {
      if (err.code === '23505' || err.code === 'ER_DUP_ENTRY') {
        console.log('✓ Default student already exists');
      } else {
        throw err;
      }
    }

    console.log('\n✅ Database initialized successfully!');
    console.log('\nDefault credentials:');
    console.log('Teacher: admin@university.edu / teacher123');
    console.log('Student: student@university.edu / student123');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = initializeDatabase;

