const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('../backend/config/database');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function addTeacher() {
  console.log('\n' + '='.repeat(60));
  console.log('➕ ADD NEW TEACHER');
  console.log('='.repeat(60));

  try {
    const name = await question('Enter teacher name: ');
    if (!name.trim()) {
      console.log('❌ Name cannot be empty!');
      return;
    }

    const email = await question('Enter teacher email: ');
    if (!email.trim() || !email.includes('@')) {
      console.log('❌ Please enter a valid email address!');
      return;
    }

    // Check if email already exists
    const existingTeacher = await db.query(
      'SELECT teacher_id FROM teacher WHERE email = ?',
      [email.trim()]
    );

    if (existingTeacher.rows.length > 0) {
      console.log('❌ Teacher with this email already exists!');
      return;
    }

    const password = await question('Enter password (default: teacher123): ') || 'teacher123';
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.query(
      'INSERT INTO teacher (name, email, password_hash) VALUES (?, ?, ?)',
      [name.trim(), email.trim(), passwordHash]
    );

    console.log('\n✅ Teacher added successfully!');
    console.log(`   Name: ${name.trim()}`);
    console.log(`   Email: ${email.trim()}`);
    console.log(`   Password: ${password}`);
    console.log(`   Teacher ID: ${result.insertId}`);

  } catch (error) {
    console.error('❌ Error adding teacher:', error.message);
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('   Email already exists in database!');
    }
  }
}

async function addStudent() {
  console.log('\n' + '='.repeat(60));
  console.log('➕ ADD NEW STUDENT');
  console.log('='.repeat(60));

  try {
    const name = await question('Enter student name: ');
    if (!name.trim()) {
      console.log('❌ Name cannot be empty!');
      return;
    }

    const rollNumber = await question('Enter roll number: ');
    if (!rollNumber.trim()) {
      console.log('❌ Roll number cannot be empty!');
      return;
    }

    // Check if roll number already exists
    const existingRoll = await db.query(
      'SELECT student_id FROM student WHERE roll_number = ?',
      [rollNumber.trim()]
    );

    if (existingRoll.rows.length > 0) {
      console.log('❌ Student with this roll number already exists!');
      return;
    }

    const email = await question('Enter student email: ');
    if (!email.trim() || !email.includes('@')) {
      console.log('❌ Please enter a valid email address!');
      return;
    }

    // Check if email already exists
    const existingEmail = await db.query(
      'SELECT student_id FROM student WHERE email = ?',
      [email.trim()]
    );

    if (existingEmail.rows.length > 0) {
      console.log('❌ Student with this email already exists!');
      return;
    }

    // Show available devices or create new one
    const devices = await db.query('SELECT device_id, device_type, os_version FROM device');
    
    if (devices.rows.length === 0) {
      console.log('\n⚠️  No devices found. Creating a new device...');
      const deviceType = await question('Enter device type (e.g., Android, iOS): ') || 'Android';
      const osVersion = await question('Enter OS version (e.g., 13.0): ') || '13.0';
      
      const deviceResult = await db.query(
        'INSERT INTO device (device_type, os_version) VALUES (?, ?)',
        [deviceType.trim(), osVersion.trim()]
      );
      
      const deviceId = deviceResult.insertId || deviceResult.rows[0]?.device_id;
      console.log(`✅ Device created with ID: ${deviceId}`);
      
      // Add student with new device
      const password = await question('Enter password (default: student123): ') || 'student123';
      const passwordHash = await bcrypt.hash(password, 10);

      const result = await db.query(
        'INSERT INTO student (name, roll_number, email, password_hash, device_id) VALUES (?, ?, ?, ?, ?)',
        [name.trim(), rollNumber.trim(), email.trim(), passwordHash, deviceId]
      );

      console.log('\n✅ Student added successfully!');
      console.log(`   Name: ${name.trim()}`);
      console.log(`   Roll Number: ${rollNumber.trim()}`);
      console.log(`   Email: ${email.trim()}`);
      console.log(`   Password: ${password}`);
      console.log(`   Device ID: ${deviceId}`);
      console.log(`   Student ID: ${result.insertId}`);

    } else {
      console.log('\n📱 Available Devices:');
      devices.rows.forEach((device, index) => {
        console.log(`   ${index + 1}. Device ID: ${device.device_id} | ${device.device_type} ${device.os_version}`);
      });
      
      const deviceChoice = await question(`\nSelect device (1-${devices.rows.length}) or press Enter to create new: `);
      
      let deviceId;
      if (deviceChoice.trim() && !isNaN(deviceChoice) && parseInt(deviceChoice) >= 1 && parseInt(deviceChoice) <= devices.rows.length) {
        deviceId = devices.rows[parseInt(deviceChoice) - 1].device_id;
        console.log(`✅ Using device ID: ${deviceId}`);
      } else {
        // Create new device
        const deviceType = await question('Enter device type (e.g., Android, iOS): ') || 'Android';
        const osVersion = await question('Enter OS version (e.g., 13.0): ') || '13.0';
        
        const deviceResult = await db.query(
          'INSERT INTO device (device_type, os_version) VALUES (?, ?)',
          [deviceType.trim(), osVersion.trim()]
        );
        
        deviceId = deviceResult.insertId || deviceResult.rows[0]?.device_id;
        console.log(`✅ Device created with ID: ${deviceId}`);
      }

      const password = await question('Enter password (default: student123): ') || 'student123';
      const passwordHash = await bcrypt.hash(password, 10);

      const result = await db.query(
        'INSERT INTO student (name, roll_number, email, password_hash, device_id) VALUES (?, ?, ?, ?, ?)',
        [name.trim(), rollNumber.trim(), email.trim(), passwordHash, deviceId]
      );

      console.log('\n✅ Student added successfully!');
      console.log(`   Name: ${name.trim()}`);
      console.log(`   Roll Number: ${rollNumber.trim()}`);
      console.log(`   Email: ${email.trim()}`);
      console.log(`   Password: ${password}`);
      console.log(`   Device ID: ${deviceId}`);
      console.log(`   Student ID: ${result.insertId}`);
    }

  } catch (error) {
    console.error('❌ Error adding student:', error.message);
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('   Email or roll number already exists in database!');
    }
  }
}

async function viewTeachers() {
  console.log('\n' + '='.repeat(60));
  console.log('📋 ALL TEACHERS');
  console.log('='.repeat(60));

  try {
    const teachers = await db.query('SELECT teacher_id, name, email FROM teacher ORDER BY teacher_id');
    
    if (teachers.rows.length === 0) {
      console.log('\n⚠️  No teachers found in database.');
    } else {
      console.log('');
      teachers.rows.forEach((teacher, index) => {
        console.log(`${index + 1}. ${teacher.name}`);
        console.log(`   Email: ${teacher.email}`);
        console.log(`   ID: ${teacher.teacher_id}`);
        console.log('');
      });
      console.log(`Total: ${teachers.rows.length} teacher(s)`);
    }
  } catch (error) {
    console.error('❌ Error fetching teachers:', error.message);
  }
}

async function viewStudents() {
  console.log('\n' + '='.repeat(60));
  console.log('📋 ALL STUDENTS');
  console.log('='.repeat(60));

  try {
    const students = await db.query(
      `SELECT s.student_id, s.name, s.roll_number, s.email, d.device_type, d.os_version 
       FROM student s 
       LEFT JOIN device d ON s.device_id = d.device_id 
       ORDER BY s.student_id`
    );
    
    if (students.rows.length === 0) {
      console.log('\n⚠️  No students found in database.');
    } else {
      console.log('');
      students.rows.forEach((student, index) => {
        console.log(`${index + 1}. ${student.name}`);
        console.log(`   Roll Number: ${student.roll_number}`);
        console.log(`   Email: ${student.email}`);
        console.log(`   Device: ${student.device_type || 'N/A'} ${student.os_version || ''}`);
        console.log(`   ID: ${student.student_id}`);
        console.log('');
      });
      console.log(`Total: ${students.rows.length} student(s)`);
    }
  } catch (error) {
    console.error('❌ Error fetching students:', error.message);
  }
}

async function showMenu() {
  console.log('\n' + '='.repeat(60));
  console.log('🎓 ATTENDANCE MANAGEMENT SYSTEM - USER MANAGEMENT');
  console.log('='.repeat(60));
  console.log('');
  console.log('1. ➕ Add Teacher');
  console.log('2. ➕ Add Student');
  console.log('3. 📋 View All Teachers');
  console.log('4. 📋 View All Students');
  console.log('5. ❌ Exit');
  console.log('');
  console.log('='.repeat(60));
}

async function main() {
  console.log('\n✅ Connected to database!');
  console.log('💡 Use the menu below to manage users\n');

  while (true) {
    await showMenu();
    const choice = await question('Enter your choice (1-5): ');

    switch (choice.trim()) {
      case '1':
        await addTeacher();
        await question('\nPress Enter to continue...');
        break;
      
      case '2':
        await addStudent();
        await question('\nPress Enter to continue...');
        break;
      
      case '3':
        await viewTeachers();
        await question('\nPress Enter to continue...');
        break;
      
      case '4':
        await viewStudents();
        await question('\nPress Enter to continue...');
        break;
      
      case '5':
        console.log('\n👋 Goodbye!');
        rl.close();
        process.exit(0);
        break;
      
      default:
        console.log('\n❌ Invalid choice! Please enter 1-5.');
        await question('\nPress Enter to continue...');
    }
  }
}

// Handle errors and cleanup
process.on('SIGINT', () => {
  console.log('\n\n👋 Goodbye!');
  rl.close();
  process.exit(0);
});

// Start the menu
main().catch((error) => {
  console.error('Fatal error:', error);
  rl.close();
  process.exit(1);
});

