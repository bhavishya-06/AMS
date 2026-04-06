# Attendance Management System

A comprehensive Attendance Management System built with Node.js, Express, React, and MySQL to prevent proxy attendance using QR codes, device binding, and location validation.

## Features

- 🔐 **Teacher & Student Authentication** - Secure login system with JWT tokens
- 📚 **Course Management** - Teachers can create and manage courses
- 📅 **Session Management** - Create class sessions with date, time, and location
- 📱 **QR Code Attendance** - Generate time-limited QR codes for attendance marking
- 📷 **QR Code Scanning** - Camera-based QR code scanning for students
- ✏️ **Manual Entry** - Fallback manual QR code entry option
- 🔒 **Anti-Proxy Measures**:
  - Device binding (one device per student)
  - Location validation (GPS-based)
  - Time window constraints
  - IP address tracking
  - QR code expiry and validation
- 📊 **Attendance Tracking** - View attendance records and statistics
- ⏰ **Late Detection** - Automatically marks attendance as "present" or "late"

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React, React Router, Axios
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **QR Code**: qrcode, qrcode.react, html5-qrcode
- **Password Hashing**: bcryptjs

## Quick Start

1. **Install Dependencies**
   ```bash
   npm run install-all
   ```

2. **Set up MySQL Database**
   ```bash
   # Create database
   mysql -u root -p
   CREATE DATABASE attendance_db;
   ```

3. **Configure Environment**
   Create `.env` file in root directory:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=attendance_db
   DB_USER=root
   DB_PASSWORD=your_password
   JWT_SECRET=your-secret-key-change-this
   PORT=5000
   ```

4. **Initialize Database**
   ```bash
   node database/init_db.js
   ```

5. **Start Backend**
   ```bash
   npm start
   ```

6. **Start Frontend** (in another terminal)
   ```bash
   npm run client
   ```

7. **Access Application**
   - Open `http://localhost:3000`
   - Default Teacher: `admin@university.edu` / `teacher123`
   - Default Student: `student@university.edu` / `student123`

## Project Structure

```
AMS/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── attendance.js
│   │   ├── courses.js
│   │   ├── sessions.js
│   │   ├── students.js
│   │   └── teachers.js
│   └── utils/
│       ├── attendanceValidation.js
│       └── validation.js
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── teacher/
│       │   ├── student/
│       │   ├── Login.js
│       │   ├── TeacherDashboard.js
│       │   └── StudentDashboard.js
│       ├── context/
│       │   └── AuthContext.js
│       ├── App.js
│       └── index.js
├── database/
│   ├── schema.sql
│   ├── init_db.js
│   └── seed.sql
└── server.js
```

## Database Schema

- **Teacher** - Teacher information and credentials
- **Student** - Student information with device binding
- **Device** - Registered devices for students
- **Course** - Courses created by teachers
- **Class_Session** - Class sessions with location and time
- **QR_Log** - Generated QR codes with expiry times
- **Attendance** - Attendance records with status tracking

## API Endpoints

### Authentication
- `POST /api/auth/teacher/login` - Teacher login
- `POST /api/auth/student/login` - Student login
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `GET /api/courses/:id` - Get course details
- `DELETE /api/courses/:id` - Delete course

### Sessions
- `GET /api/sessions` - Get all sessions
- `POST /api/sessions` - Create session
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/generate-qr` - Generate QR code
- `GET /api/sessions/:id/attendance` - Get session attendance

### Attendance
- `POST /api/attendance/mark` - Mark attendance
- `GET /api/attendance/my-attendance` - Get student's attendance
- `GET /api/attendance/my-statistics` - Get attendance statistics

## Security Features

1. **Device Binding**: Each student must use their registered device
2. **Location Validation**: GPS coordinates are validated (lenient for accuracy)
3. **Time Constraints**: Attendance can only be marked during session time window
4. **QR Code Expiry**: QR codes expire after 1 hour
5. **Unique Sessions**: Students can only mark attendance once per session

## License

ISC

## Author

Attendance Management System - RDBMS Project

