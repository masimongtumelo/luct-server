CREATE DATABASE IF NOT EXISTS `luct-reporting-system`;
USE `luct-reporting-system`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Lecturer','Student','PRL','PL') NOT NULL
);

-- Courses table
CREATE TABLE IF NOT EXISTS `courses` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    courseName VARCHAR(100) NOT NULL,
    courseCode VARCHAR(20) NOT NULL,
    assignedLecturer VARCHAR(100)
);

-- Lectures table
CREATE TABLE IF NOT EXISTS `lectures` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lectureName VARCHAR(100) NOT NULL,
    courseId INT NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
);

-- Reports table
CREATE TABLE IF NOT EXISTS `reports` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lecturerName VARCHAR(100) NOT NULL,
    courseName VARCHAR(100) NOT NULL,
    className VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    actualStudents INT NOT NULL,
    totalStudents INT NOT NULL,
    topic VARCHAR(255) NOT NULL,
    learningOutcomes TEXT,
    recommendations TEXT,
    rating FLOAT DEFAULT 0,
    feedback TEXT DEFAULT ''
);

-- Student-Course assignment (optional)
CREATE TABLE IF NOT EXISTS `student_courses` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    studentId INT NOT NULL,
    courseId INT NOT NULL,
    FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
);
