-- Seed data for testing the Attendance Management System
-- This file contains sample data for development and testing

-- Insert sample devices
INSERT INTO device (device_type, os_version) VALUES
('Android', '13.0'),
('iOS', '16.5'),
('Android', '12.0'),
('Android', '11.0'),
('iOS', '15.4'),
('Android', '13.0');

-- Insert sample locations (classrooms)
INSERT INTO location (latitude, longitude, wifi_mac_address, location_name) VALUES
(28.7041, 77.1025, 'AA:BB:CC:DD:EE:01', 'Room 101 - Main Hall'),
(28.7042, 77.1026, 'AA:BB:CC:DD:EE:02', 'Room 102 - Lab'),
(28.7043, 77.1027, 'AA:BB:CC:DD:EE:03', 'Room 103 - Seminar Hall');

-- Insert sample teachers (password: teacher123)
-- Note: These are placeholder hashes. In production, use bcrypt to hash passwords
INSERT INTO teacher (name, email, password_hash) VALUES
('Dr. John Smith', 'john.smith@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Prof. Sarah Johnson', 'sarah.johnson@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
('Dr. Michael Brown', 'michael.brown@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Insert sample students (password: student123)
-- Note: In production, use bcrypt to hash passwords
INSERT INTO student (name, roll_number, email, password_hash, device_id) VALUES
('Alice Williams', 'ROLL001', 'alice@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
('Bob Anderson', 'ROLL002', 'bob@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2),
('Charlie Davis', 'ROLL003', 'charlie@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3),
('Diana Martinez', 'ROLL004', 'diana@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 4),
('Eve Taylor', 'ROLL005', 'eve@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 5);

-- Insert sample courses
INSERT INTO course (course_name, course_code, teacher_id) VALUES
('Database Management Systems', 'CS301', 1),
('Web Development', 'CS302', 2),
('Software Engineering', 'CS303', 1),
('Computer Networks', 'CS304', 3);

-- Insert sample class sessions
INSERT INTO class_session (course_id, date, start_time, end_time, wifi_mac_address, location_lat, location_long) VALUES
(1, CURRENT_DATE, '09:00:00', '10:30:00', 'AA:BB:CC:DD:EE:01', 28.7041, 77.1025),
(2, CURRENT_DATE, '11:00:00', '12:30:00', 'AA:BB:CC:DD:EE:02', 28.7042, 77.1026),
(3, CURRENT_DATE, '14:00:00', '15:30:00', 'AA:BB:CC:DD:EE:01', 28.7041, 77.1025),
(1, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY), '09:00:00', '10:30:00', 'AA:BB:CC:DD:EE:01', 28.7041, 77.1025);

