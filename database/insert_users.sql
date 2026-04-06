# ============================================
# Easy Copy-Paste User Data for MySQL
# ============================================
# This file contains ready-to-use INSERT statements for teachers and students
# You can copy-paste these directly into MySQL or modify the values
# ============================================

-- ============================================
-- STEP 1: First, create devices (required for students)
-- ============================================
-- Each student needs a device_id, so insert devices first
-- You can add more devices by copying the format below

INSERT INTO device (device_type, os_version) VALUES
('Android', '13.0'),
('iOS', '16.5'),
('Android', '12.0'),
('Android', '11.0'),
('iOS', '15.4'),
('Windows', '11.0'),
('MacOS', '13.0');

-- ============================================
-- STEP 2: Insert Teachers
-- ============================================
-- Format: (name, email, password_hash)
-- Default password for all teachers below: "teacher123"
-- To create new teachers with different passwords, use the hash_generator.js script

INSERT INTO teacher (name, email, password_hash) VALUES
('Admin Teacher', 'admin@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Dr. John Smith', 'john.smith@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Prof. Sarah Johnson', 'sarah.johnson@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Dr. Michael Brown', 'michael.brown@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- To add more teachers, copy this format:
-- ('Teacher Name', 'teacher.email@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),

-- ============================================
-- STEP 3: Insert Students
-- ============================================
-- Format: (name, roll_number, email, password_hash, device_id)
-- Default password for all students below: "student123"
-- device_id must match an existing device_id from STEP 1
-- To create new students with different passwords, use the hash_generator.js script

INSERT INTO student (name, roll_number, email, password_hash, device_id) VALUES
('Sample Student', 'ROLL001', 'student@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
('Alice Williams', 'ROLL002', 'alice@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2),
('Bob Anderson', 'ROLL003', 'bob@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3),
('Charlie Davis', 'ROLL004', 'charlie@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 4),
('Diana Martinez', 'ROLL005', 'diana@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 5),
('Eve Taylor', 'ROLL006', 'eve@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 6);

-- To add more students, copy this format:
-- ('Student Name', 'ROLLXXX', 'student.email@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),

-- ============================================
-- DEFAULT CREDENTIALS:
-- ============================================
-- Teachers: Any email from above / password: "teacher123"
-- Students: Any email from above / password: "student123"
-- ============================================

