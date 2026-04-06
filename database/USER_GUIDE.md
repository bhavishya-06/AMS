# 📝 How to Add Teachers and Students to Database

## 🎯 Easiest Method: CLI Menu-Driven Tool (RECOMMENDED)

### Step 1: Run the Menu Tool
```bash
npm run manage-users
```

Or directly:
```bash
node database/manage_users.js
```

### Step 2: Use the Interactive Menu
You'll see a menu with options:
1. ➕ Add Teacher
2. ➕ Add Student
3. 📋 View All Teachers
4. 📋 View All Students
5. ❌ Exit

Just follow the prompts! The tool will:
- ✅ Validate inputs
- ✅ Check for duplicate emails/roll numbers
- ✅ Automatically create devices for students
- ✅ Hash passwords securely
- ✅ Show success messages

**Example:**
```
Enter your choice (1-5): 1
Enter teacher name: Dr. John Doe
Enter teacher email: john.doe@university.edu
Enter password (default: teacher123): mypassword
✅ Teacher added successfully!
```

---

## Quick Method: Copy-Paste SQL File

### Step 1: Open MySQL
```bash
mysql -u root -p
```

### Step 2: Select your database
```sql
USE attendance_db;
```

### Step 3: Copy-paste from `database/insert_users.sql`

Open `database/insert_users.sql` and copy-paste the entire content into MySQL.

This will add:
- ✅ 7 devices (required for students)
- ✅ 4 teachers (with password: `teacher123`)
- ✅ 6 students (with password: `student123`)

---

## Method 2: Add Individual Users

### To Add a New Teacher:

```sql
INSERT INTO teacher (name, email, password_hash) VALUES
('Your Teacher Name', 'teacher.email@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
```

**Password:** `teacher123` (for the hash above)

### To Add a New Student:

**First, create a device:**
```sql
INSERT INTO device (device_type, os_version) VALUES
('Android', '13.0');
```

**Then, add the student (use the device_id from above):**
```sql
INSERT INTO student (name, roll_number, email, password_hash, device_id) VALUES
('Student Name', 'ROLL007', 'student@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1);
```

**Password:** `student123` (for the hash above)

---

## Method 3: Generate Custom Password Hashes

If you want different passwords:

1. **Run the hash generator:**
   ```bash
   node database/hash_generator.js
   ```

2. **Edit `database/hash_generator.js`** and change the password list:
   ```javascript
   const passwords = [
     'teacher123',  // Default teacher password
     'student123',  // Default student password
     'mypassword',  // Your custom password here
   ];
   ```

3. **Run again** and copy the hash:
   ```bash
   node database/hash_generator.js
   ```

4. **Use the hash** in your INSERT statement:
   ```sql
   INSERT INTO teacher (name, email, password_hash) VALUES
   ('Teacher Name', 'teacher@university.edu', 'PASTE_HASH_HERE');
   ```

---

## Default Login Credentials

After running `insert_users.sql`:

### Teachers:
- Email: `admin@university.edu` → Password: `teacher123`
- Email: `john.smith@university.edu` → Password: `teacher123`
- Email: `sarah.johnson@university.edu` → Password: `teacher123`
- Email: `michael.brown@university.edu` → Password: `teacher123`

### Students:
- Email: `student@university.edu` → Password: `student123`
- Email: `alice@student.edu` → Password: `student123`
- Email: `bob@student.edu` → Password: `student123`
- Email: `charlie@student.edu` → Password: `student123`
- Email: `diana@student.edu` → Password: `student123`
- Email: `eve@student.edu` → Password: `student123`

---

## Important Notes:

1. **Each student MUST have a unique device_id** - one device per student
2. **Emails must be unique** - cannot duplicate emails
3. **Roll numbers must be unique** - cannot duplicate roll numbers
4. **Password hashes** are pre-generated for convenience. For production, always use strong, unique passwords

---

## Troubleshooting

**Error: "Duplicate entry"**
- The email or roll_number already exists
- Change the email/roll_number to something unique

**Error: "Foreign key constraint fails"**
- For students: Make sure the device_id exists in the device table
- For courses: Make sure the teacher_id exists in the teacher table

**Error: "Cannot connect to MySQL"**
- Check your `.env` file has correct database credentials
- Make sure MySQL is running

