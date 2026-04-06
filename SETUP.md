# Quick Setup Guide

## Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## Step 2: Configure MySQL

1. Make sure MySQL is installed and running
2. Create a database:

```sql
CREATE DATABASE attendance_db;
```

3. Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=attendance_db
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your-secret-key-change-this-in-production
PORT=5000
```

## Step 3: Initialize Database

```bash
node database/init_db.js
```

This will:
- Create all database tables
- Create default admin teacher (`admin@university.edu` / `teacher123`)
- Create default student (`student@university.edu` / `student123`)

## Step 4: Start the Application

### Terminal 1 - Backend Server:
```bash
npm start
```

The server will run on `http://localhost:5000`

### Terminal 2 - Frontend:
```bash
npm run client
```

The frontend will run on `http://localhost:3000`

## Step 5: Access the Application

1. Open browser: `http://localhost:3000`
2. Login as Teacher:
   - Email: `admin@university.edu`
   - Password: `teacher123`
3. Login as Student:
   - Email: `student@university.edu`
   - Password: `student123`

## Default Credentials

### Teacher:
- Email: `admin@university.edu`
- Password: `teacher123`

### Student:
- Email: `student@university.edu`
- Password: `student123`
- Roll Number: `ROLL001`

## Troubleshooting

### Database Connection Error
- Make sure MySQL is running
- Check `.env` file has correct database credentials
- Verify database `attendance_db` exists

### Port Already in Use
- Change `PORT` in `.env` file
- Or stop the process using port 5000/3000

### Module Not Found Errors
- Run `npm install` in root directory
- Run `npm install` in `client` directory

### Camera Not Working (Student Portal)
- Use the "Manual Entry" option instead
- Grant camera permissions in browser
- Try a different browser

## Next Steps

1. Create courses as a teacher
2. Create sessions for courses
3. Generate QR codes for sessions
4. Mark attendance as a student using QR codes

## Adding More Users

See `database/USER_GUIDE.md` for instructions on adding more teachers and students.

