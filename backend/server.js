// server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // React app
  credentials: true
}));
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'luct-reporting-system',
  charset: 'utf8mb4'
});

// Database connection with error handling
db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    console.log('Please ensure:');
    console.log('1. XAMPP MySQL is running');
    console.log('2. Database exists in phpMyAdmin');
    console.log('3. MySQL credentials in .env are correct');
    process.exit(1);
  } else {
    console.log('✅ Connected to MySQL database');
    initializeDatabase();
  }
});

// Handle database connection errors
db.on('error', (err) => {
  console.error('Database error:', err);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    console.log('Reconnecting to database...');
    db.connect();
  }
});

// Initialize database tables
function initializeDatabase() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('lecturer', 'student', 'prl', 'pl') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS courses (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      courseCode VARCHAR(50) UNIQUE,
      assignedLecturerId INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assignedLecturerId) REFERENCES users(id) ON DELETE SET NULL
    )`,
    
    `CREATE TABLE IF NOT EXISTS reports (
      id INT PRIMARY KEY AUTO_INCREMENT,
      courseName VARCHAR(255) NOT NULL,
      className VARCHAR(255) NOT NULL,
      week INT NOT NULL,
      date DATE NOT NULL,
      lecturerName VARCHAR(255) NOT NULL,
      lecturerId INT NOT NULL,  -- Added to link report to lecturer
      actualStudents INT NOT NULL,
      totalStudents INT NOT NULL,
      feedback TEXT,
      rating INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lecturerId) REFERENCES users(id) ON DELETE CASCADE
    )`,
    
    `CREATE TABLE IF NOT EXISTS lectures (
      id INT PRIMARY KEY AUTO_INCREMENT,
      courseId INT,
      name VARCHAR(255) NOT NULL,
      date DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
    )`,

    `CREATE TABLE IF NOT EXISTS student_courses (
      id INT PRIMARY KEY AUTO_INCREMENT,
      studentId INT NOT NULL,
      courseId INT NOT NULL,
      enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE,
      UNIQUE KEY unique_student_course (studentId, courseId)
    )`
  ];

  tables.forEach((tableSQL, index) => {
    db.query(tableSQL, (err) => {
      if (err) {
        console.error(`Error creating table ${index + 1}:`, err.message);
      } else {
        console.log(`✅ Table ${index + 1} ready`);
      }
    });
  });

  // Insert sample data for testing
  insertSampleData();
}

// Insert sample data for testing
function insertSampleData() {
  // Check if users already exist to avoid duplicates
  const checkUsers = 'SELECT COUNT(*) as count FROM users';
  db.query(checkUsers, (err, results) => {
    if (err) return;
    
    if (results[0].count === 0) {
      console.log('📝 Inserting sample data...');
      
      // Sample users with hashed passwords
      const sampleUsers = [
        ['Dr. John Smith', 'lecturer@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'lecturer'],
        ['Alice Johnson', 'student@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student'],
        ['Prof. Robert Brown', 'prl@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'prl'],
        ['Dr. Sarah Wilson', 'pl@luct.ac.za', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pl']
      ];

      sampleUsers.forEach((user, index) => {
        const insertUser = 'INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
        db.query(insertUser, user, (err, result) => {
          if (err) console.error('Error inserting user:', err);
          else if (result.insertId) console.log(`✅ Sample user ${index + 1} added`);
        });
      });

      // Insert sample courses after a delay to ensure users are created
      setTimeout(() => {
        const sampleCourses = [
          ['Database Systems', 'CS101', 1],
          ['Web Development', 'CS102', 1],
          ['Software Engineering', 'CS201', 1]
        ];

        sampleCourses.forEach((course, index) => {
          const insertCourse = 'INSERT IGNORE INTO courses (name, courseCode, assignedLecturerId) VALUES (?, ?, ?)';
          db.query(insertCourse, course, (err, result) => {
            if (err) console.error('Error inserting course:', err);
            else if (result.insertId) console.log(`✅ Sample course ${index + 1} added`);
          });
        });

        // Insert sample reports
        const sampleReports = [
          ['Database Systems', 'CS101 Class A', 1, '2024-01-15', 'Dr. John Smith', 1, 45, 50],
          ['Web Development', 'CS102 Class B', 2, '2024-01-16', 'Dr. John Smith', 1, 38, 40],
          ['Software Engineering', 'CS201 Class A', 3, '2024-01-17', 'Dr. John Smith', 1, 42, 45]
        ];

        sampleReports.forEach((report, index) => {
          const insertReport = 'INSERT IGNORE INTO reports (courseName, className, week, date, lecturerName, lecturerId, actualStudents, totalStudents) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
          db.query(insertReport, report, (err, result) => {
            if (err) console.error('Error inserting report:', err);
            else if (result.insertId) console.log(`✅ Sample report ${index + 1} added`);
          });
        });
      }, 1000);
    }
  });
}

/* ------------------------
   AUTHENTICATION MIDDLEWARE
------------------------ */

// Simple authentication middleware (in real app, use JWT tokens)
const authenticateUser = (req, res, next) => {
  const userId = req.headers['user-id'] || req.body.userId || req.query.userId;
  
  if (!userId) {
    return res.status(401).json({ success: false, msg: 'Authentication required' });
  }

  const sql = 'SELECT * FROM users WHERE id = ?';
  db.query(sql, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Database error', error: err.message });
    }
    
    if (results.length === 0) {
      return res.status(401).json({ success: false, msg: 'User not found' });
    }

    req.user = results[0];
    next();
  });
};

/* ------------------------
   USERS (Auth/Register/Login)
------------------------ */

// Register with validation
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, msg: 'All fields are required' });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, msg: 'Invalid email format' });
    }

    // Password strength
    if (password.length < 6) {
      return res.status(400).json({ success: false, msg: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const checkSql = 'SELECT id FROM users WHERE email = ?';
    db.query(checkSql, [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ success: false, msg: 'Database error', error: err.message });
      }
      
      if (results.length > 0) {
        return res.status(400).json({ success: false, msg: 'User already exists with this email' });
      }

      // Hash password and create user
      const hashedPassword = await bcrypt.hash(password, 10);
      const insertSql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
      
      db.query(insertSql, [name, email, hashedPassword, role], (err, result) => {
        if (err) {
          return res.status(500).json({ success: false, msg: 'Error registering user', error: err.message });
        }
        
        res.json({ 
          success: true, 
          msg: 'User registered successfully', 
          userId: result.insertId,
          user: { id: result.insertId, name, email, role }
        });
      });
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, msg: 'Server error during registration' });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, msg: 'Email and password are required' });
  }

  const sql = 'SELECT * FROM users WHERE email = ?';
  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Database error', error: err.message });
    }
    
    if (results.length === 0) {
      return res.status(400).json({ success: false, msg: 'User not found' });
    }

    const user = results[0];
    
    try {
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return res.status(400).json({ success: false, msg: 'Incorrect password' });
      }

      res.json({ 
        success: true, 
        msg: 'Login successful', 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email,
          role: user.role 
        } 
      });
    } catch (error) {
      console.error('Password comparison error:', error);
      res.status(500).json({ success: false, msg: 'Authentication error' });
    }
  });
});

// Get user profile
app.get('/api/user/profile', authenticateUser, (req, res) => {
  res.json({ 
    success: true, 
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

/* ------------------------
   REPORTS (User-specific)
------------------------ */

// Add report (linked to lecturer)
app.post('/api/reports', authenticateUser, (req, res) => {
  const { courseName, className, week, date, actualStudents, totalStudents } = req.body;
  
  if (!courseName || !className || !week || !date || !actualStudents || !totalStudents) {
    return res.status(400).json({ success: false, msg: 'All report fields are required' });
  }

  // Link report to the logged-in lecturer
  const sql = 'INSERT INTO reports (courseName, className, week, date, lecturerName, lecturerId, actualStudents, totalStudents) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [courseName, className, week, date, req.user.name, req.user.id, actualStudents, totalStudents], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error adding report', error: err.message });
    }
    res.json({ success: true, msg: 'Report added successfully', reportId: result.insertId });
  });
});

// Get reports based on user role
app.get('/api/reports', authenticateUser, (req, res) => {
  let sql = '';
  let params = [];

  if (req.user.role === 'lecturer') {
    // Lecturers see only their own reports
    sql = 'SELECT * FROM reports WHERE lecturerId = ? ORDER BY created_at DESC';
    params = [req.user.id];
  } else if (req.user.role === 'student') {
    // Students see all reports (or you can customize this)
    sql = 'SELECT * FROM reports ORDER BY created_at DESC';
  } else {
    // PRL and PL see all reports
    sql = 'SELECT * FROM reports ORDER BY created_at DESC';
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error fetching reports', error: err.message });
    }
    res.json({ success: true, reports: results, userRole: req.user.role });
  });
});

// Get single report by ID (with authorization)
app.get('/api/reports/:id', authenticateUser, (req, res) => {
  const { id } = req.params;
  let sql = 'SELECT * FROM reports WHERE id = ?';
  let params = [id];

  // If user is lecturer, ensure they can only access their own reports
  if (req.user.role === 'lecturer') {
    sql += ' AND lecturerId = ?';
    params.push(req.user.id);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error fetching report', error: err.message });
    }
    if (results.length === 0) {
      return res.status(404).json({ success: false, msg: 'Report not found or access denied' });
    }
    res.json({ success: true, report: results[0] });
  });
});

// Update report feedback/rating
app.put('/api/reports/:id', authenticateUser, (req, res) => {
  const { feedback, rating } = req.body;
  const { id } = req.params;
  
  let sql = 'UPDATE reports SET feedback = ?, rating = ? WHERE id = ?';
  let params = [feedback, rating, id];

  // If user is lecturer, they can only update their own reports
  if (req.user.role === 'lecturer') {
    sql += ' AND lecturerId = ?';
    params.push(req.user.id);
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error updating report', error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, msg: 'Report not found or access denied' });
    }
    res.json({ success: true, msg: 'Report updated successfully' });
  });
});

// Delete report (with authorization)
app.delete('/api/reports/:id', authenticateUser, (req, res) => {
  const { id } = req.params;
  
  let sql = 'DELETE FROM reports WHERE id = ?';
  let params = [id];

  // If user is lecturer, they can only delete their own reports
  if (req.user.role === 'lecturer') {
    sql += ' AND lecturerId = ?';
    params.push(req.user.id);
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error deleting report', error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, msg: 'Report not found or access denied' });
    }
    res.json({ success: true, msg: 'Report deleted successfully' });
  });
});

/* ------------------------
   COURSES (User-specific)
------------------------ */

// Add course
app.post('/api/courses', authenticateUser, (req, res) => {
  const { name, courseCode } = req.body;
  
  if (!name || !courseCode) {
    return res.status(400).json({ success: false, msg: 'Course name and code are required' });
  }

  const sql = 'INSERT INTO courses (name, courseCode, assignedLecturerId) VALUES (?, ?, ?)';
  db.query(sql, [name, courseCode, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error adding course', error: err.message });
    }
    res.json({ success: true, msg: 'Course added successfully', courseId: result.insertId });
  });
});

// Get courses based on user role
app.get('/api/courses', authenticateUser, (req, res) => {
  let sql = '';
  let params = [];

  if (req.user.role === 'lecturer') {
    // Lecturers see only their assigned courses
    sql = 'SELECT * FROM courses WHERE assignedLecturerId = ? ORDER BY created_at DESC';
    params = [req.user.id];
  } else {
    // Students, PRL, PL see all courses
    sql = 'SELECT c.*, u.name as lecturerName FROM courses c LEFT JOIN users u ON c.assignedLecturerId = u.id ORDER BY c.created_at DESC';
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error fetching courses', error: err.message });
    }
    res.json({ success: true, courses: results });
  });
});

// Get user dashboard data
app.get('/api/dashboard', authenticateUser, (req, res) => {
  const userId = req.user.id;
  const userRole = req.user.role;

  let reportsQuery = '';
  let coursesQuery = '';
  let reportsParams = [];
  let coursesParams = [];

  if (userRole === 'lecturer') {
    reportsQuery = 'SELECT COUNT(*) as reportCount FROM reports WHERE lecturerId = ?';
    coursesQuery = 'SELECT COUNT(*) as courseCount FROM courses WHERE assignedLecturerId = ?';
    reportsParams = [userId];
    coursesParams = [userId];
  } else {
    reportsQuery = 'SELECT COUNT(*) as reportCount FROM reports';
    coursesQuery = 'SELECT COUNT(*) as courseCount FROM courses';
  }

  // Get report count
  db.query(reportsQuery, reportsParams, (err, reportResults) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error fetching dashboard data' });
    }

    // Get course count
    db.query(coursesQuery, coursesParams, (err, courseResults) => {
      if (err) {
        return res.status(500).json({ success: false, msg: 'Error fetching dashboard data' });
      }

      res.json({
        success: true,
        dashboard: {
          reportCount: reportResults[0].reportCount,
          courseCount: courseResults[0].courseCount,
          userRole: userRole,
          userName: req.user.name
        }
      });
    });
  });
});

/* ------------------------
   LECTURES
------------------------ */

// Add lecture
app.post('/api/lectures', authenticateUser, (req, res) => {
  const { courseId, name, date } = req.body;
  
  if (!courseId || !name || !date) {
    return res.status(400).json({ success: false, msg: 'All lecture fields are required' });
  }

  const sql = 'INSERT INTO lectures (courseId, name, date) VALUES (?, ?, ?)';
  db.query(sql, [courseId, name, date], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error adding lecture', error: err.message });
    }
    res.json({ success: true, msg: 'Lecture added successfully', lectureId: result.insertId });
  });
});

// Get all lectures
app.get('/api/lectures', authenticateUser, (req, res) => {
  const sql = `
    SELECT l.*, c.name as courseName 
    FROM lectures l 
    LEFT JOIN courses c ON l.courseId = c.id 
    ORDER BY l.date DESC
  `;
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, msg: 'Error fetching lectures', error: err.message });
    }
    res.json({ success: true, lectures: results });
  });
});

/* ------------------------
   HEALTH CHECK & DEFAULT ROUTES
------------------------ */

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'LUCT Reporting System API is running', 
    timestamp: new Date().toISOString(),
    database: 'Connected'
  });
});

// Default route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to LUCT Reporting System API!',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/user/profile'],
      reports: ['GET /api/reports', 'POST /api/reports', 'PUT /api/reports/:id'],
      courses: ['GET /api/courses', 'POST /api/courses'],
      dashboard: ['GET /api/dashboard'],
      lectures: ['GET /api/lectures', 'POST /api/lectures']
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, msg: 'API endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ success: false, msg: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at: http://localhost:${PORT}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`👤 Sample login: lecturer@luct.ac.za / password`);
});

module.exports = app;