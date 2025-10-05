const db = require('../config/db');

const Course = {
  create: (course, callback) => {
    const { courseName, courseCode, assignedLecturer } = course;
    db.query('INSERT INTO courses (courseName, courseCode, assignedLecturer) VALUES (?, ?, ?)', [courseName, courseCode, assignedLecturer], callback);
  },
  findAll: (callback) => db.query('SELECT * FROM courses', callback),
  update: (id, course, callback) => {
    const { courseName, courseCode, assignedLecturer } = course;
    db.query('UPDATE courses SET courseName=?, courseCode=?, assignedLecturer=? WHERE id=?', [courseName, courseCode, assignedLecturer, id], callback);
  }
};

module.exports = Course;
