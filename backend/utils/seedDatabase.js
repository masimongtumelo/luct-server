const db = require('../config/db');
const bcrypt = require('bcrypt');

const seed = async () => {
  try {
    // Seed Users
    const users = [
      { name: 'Lecturer1', password: '1234', role: 'Lecturer' },
      { name: 'Student1', password: '1234', role: 'Student' },
      { name: 'PRL1', password: '1234', role: 'PRL' },
      { name: 'PL1', password: '1234', role: 'PL' },
    ];

    for (const u of users) {
      const hash = await bcrypt.hash(u.password, 10);
      db.query('INSERT INTO users (name, password, role) VALUES (?, ?, ?)', [u.name, hash, u.role]);
    }

    // Seed Courses
    const courses = [
      { courseName: 'Computer Science 101', courseCode: 'CS101', assignedLecturer: 'Lecturer1' },
      { courseName: 'Mathematics 101', courseCode: 'MATH101', assignedLecturer: 'Lecturer1' },
    ];
    for (const c of courses) {
      db.query('INSERT INTO courses (courseName, courseCode, assignedLecturer) VALUES (?, ?, ?)', [c.courseName, c.courseCode, c.assignedLecturer]);
    }

    console.log('✅ Database seeded successfully');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  }
};

seed();
