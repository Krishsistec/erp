-- University ERP System Database Schema
-- Created for comprehensive student and faculty management

CREATE DATABASE IF NOT EXISTS university_erp;
USE university_erp;

-- Users table (base table for authentication)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role ENUM('student', 'faculty', 'admin', 'staff') NOT NULL,
    google_id VARCHAR(255) UNIQUE,
    microsoft_id VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    phone VARCHAR(20),
    address TEXT,
    course VARCHAR(100),
    semester INT,
    batch_year YEAR,
    profile_image VARCHAR(255),
    biometric_data TEXT, -- For biometric attendance
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Faculty table
CREATE TABLE faculty (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    faculty_id VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    designation VARCHAR(100),
    phone VARCHAR(20),
    office_room VARCHAR(50),
    specialization TEXT,
    profile_image VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Courses table
CREATE TABLE courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_code VARCHAR(20) UNIQUE NOT NULL,
    course_name VARCHAR(200) NOT NULL,
    department VARCHAR(100),
    credits INT DEFAULT 3,
    semester INT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Class schedule table
CREATE TABLE class_schedule (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    faculty_id INT NOT NULL,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number VARCHAR(50),
    batch_year YEAR,
    semester INT,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(id)
);

-- Attendance sessions (when teacher starts a session)
CREATE TABLE attendance_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    session_date DATE NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    session_code VARCHAR(10) UNIQUE, -- For biometric/QR code attendance
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT NOT NULL,
    FOREIGN KEY (schedule_id) REFERENCES class_schedule(id),
    FOREIGN KEY (created_by) REFERENCES faculty(id)
);

-- Student attendance records
CREATE TABLE attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    session_id INT NOT NULL,
    student_id INT NOT NULL,
    status ENUM('present', 'absent', 'late') DEFAULT 'present',
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    biometric_verified BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (session_id) REFERENCES attendance_sessions(id),
    FOREIGN KEY (student_id) REFERENCES students(id),
    UNIQUE KEY unique_attendance (session_id, student_id)
);

-- Online classes (Teams/Meet integration)
CREATE TABLE online_classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    meeting_url VARCHAR(500),
    meeting_id VARCHAR(100),
    platform ENUM('teams', 'meet', 'zoom', 'other') DEFAULT 'teams',
    start_time TIMESTAMP NOT NULL,
    duration_minutes INT DEFAULT 60,
    recording_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES class_schedule(id)
);

-- Exams table
CREATE TABLE exams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    exam_name VARCHAR(200) NOT NULL,
    exam_type ENUM('midterm', 'final', 'quiz', 'assignment', 'practical') NOT NULL,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes INT NOT NULL,
    total_marks INT NOT NULL,
    room_number VARCHAR(50),
    instructions TEXT,
    semester INT,
    batch_year YEAR,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Student results
CREATE TABLE results (
    id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id INT NOT NULL,
    student_id INT NOT NULL,
    marks_obtained DECIMAL(5,2),
    grade VARCHAR(5),
    remarks TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    graded_by INT,
    graded_at TIMESTAMP,
    FOREIGN KEY (exam_id) REFERENCES exams(id),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (graded_by) REFERENCES faculty(id),
    UNIQUE KEY unique_result (exam_id, student_id)
);

-- Internal marks/continuous assessment
CREATE TABLE internal_marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    assessment_type VARCHAR(100), -- 'assignment', 'quiz', 'presentation', etc.
    marks_obtained DECIMAL(5,2),
    total_marks DECIMAL(5,2),
    assessment_date DATE,
    semester INT,
    remarks TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Fee structure
CREATE TABLE fee_structure (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    tuition_fee DECIMAL(10,2) NOT NULL,
    laboratory_fee DECIMAL(10,2) DEFAULT 0,
    library_fee DECIMAL(10,2) DEFAULT 0,
    sports_fee DECIMAL(10,2) DEFAULT 0,
    other_fees DECIMAL(10,2) DEFAULT 0,
    total_fee DECIMAL(10,2) NOT NULL
);

-- Student fee payments
CREATE TABLE fee_payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    fee_structure_id INT NOT NULL,
    amount_paid DECIMAL(10,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method ENUM('online', 'cash', 'cheque', 'card') DEFAULT 'online',
    transaction_id VARCHAR(100),
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    receipt_number VARCHAR(50) UNIQUE,
    remarks TEXT,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (fee_structure_id) REFERENCES fee_structure(id)
);

-- Library books
CREATE TABLE library_books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(300) NOT NULL,
    author VARCHAR(200),
    publisher VARCHAR(200),
    publication_year YEAR,
    category VARCHAR(100),
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    shelf_location VARCHAR(50),
    description TEXT
);

-- Library transactions (issue/return)
CREATE TABLE library_transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    book_id INT NOT NULL,
    student_id INT NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    fine_amount DECIMAL(8,2) DEFAULT 0,
    status ENUM('issued', 'returned', 'overdue', 'lost') DEFAULT 'issued',
    FOREIGN KEY (book_id) REFERENCES library_books(id),
    FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Hostel blocks
CREATE TABLE hostel_blocks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    block_name VARCHAR(50) NOT NULL,
    total_rooms INT NOT NULL,
    occupied_rooms INT DEFAULT 0,
    warden_id INT,
    facilities TEXT,
    FOREIGN KEY (warden_id) REFERENCES faculty(id)
);

-- Hostel rooms
CREATE TABLE hostel_rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    block_id INT NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    room_type ENUM('single', 'double', 'triple', 'quad') DEFAULT 'double',
    capacity INT NOT NULL,
    current_occupancy INT DEFAULT 0,
    monthly_rent DECIMAL(8,2),
    facilities TEXT,
    FOREIGN KEY (block_id) REFERENCES hostel_blocks(id),
    UNIQUE KEY unique_room (block_id, room_number)
);

-- Hostel allocations
CREATE TABLE hostel_allocations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    allocation_date DATE NOT NULL,
    checkout_date DATE,
    status ENUM('active', 'checkout', 'transferred') DEFAULT 'active',
    monthly_rent DECIMAL(8,2),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (room_id) REFERENCES hostel_rooms(id)
);

-- AI Assistant conversations
CREATE TABLE ai_conversations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    conversation_type ENUM('query', 'doubt', 'notice', 'general') DEFAULT 'general',
    sentiment VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Notices/Announcements
CREATE TABLE notices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(300) NOT NULL,
    content TEXT NOT NULL,
    type ENUM('general', 'academic', 'exam', 'fee', 'hostel', 'library') DEFAULT 'general',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    target_audience ENUM('all', 'students', 'faculty', 'staff') DEFAULT 'all',
    course_filter VARCHAR(100), -- If specific to a course
    semester_filter INT, -- If specific to a semester
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- System configuration
CREATE TABLE system_config (
    id INT PRIMARY KEY AUTO_INCREMENT,
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT NOT NULL,
    description TEXT,
    updated_by INT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Insert initial configuration
INSERT INTO system_config (config_key, config_value, description) VALUES
('university_name', 'SiSTec University', 'University name for branding'),
('academic_year', '2024-25', 'Current academic year'),
('attendance_threshold', '75', 'Minimum attendance percentage required'),
('fine_per_day', '5.00', 'Library fine per day for overdue books'),
('biometric_enabled', 'true', 'Enable biometric attendance'),
('ai_assistant_enabled', 'true', 'Enable AI assistant chatbot');

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_student_id ON students(student_id);
CREATE INDEX idx_attendance_session_student ON attendance(session_id, student_id);
CREATE INDEX idx_results_student_course ON results(student_id, exam_id);
CREATE INDEX idx_library_transactions_student ON library_transactions(student_id, status);
CREATE INDEX idx_notices_active ON notices(is_active, created_at);

-- Create sample admin user (password: admin123 - should be hashed in production)
INSERT INTO users (email, password_hash, role) VALUES 
('admin@sistec.edu', '$2a$10$YourHashedPasswordHere', 'admin');

-- Create sample faculty user
INSERT INTO users (email, password_hash, role) VALUES 
('faculty@sistec.edu', '$2a$10$YourHashedPasswordHere', 'faculty');

-- Create sample student user
INSERT INTO users (email, password_hash, role) VALUES 
('student@sistec.edu', '$2a$10$YourHashedPasswordHere', 'student');