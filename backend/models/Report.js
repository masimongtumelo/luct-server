const db = require('../config/db');

const Report = {
  create: (report, callback) => {
    const { lecturerName, courseName, className, date, actualStudents, totalStudents, topic, learningOutcomes, recommendations, rating, feedback } = report;
    db.query(
      `INSERT INTO reports (lecturerName, courseName, className, date, actualStudents, totalStudents, topic, learningOutcomes, recommendations, rating, feedback)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [lecturerName, courseName, className, date, actualStudents, totalStudents, topic, learningOutcomes, recommendations, rating || 0, feedback || ''],
      callback
    );
  },
  findAll: (callback) => db.query('SELECT * FROM reports ORDER BY date DESC', callback),
  findByLecturer: (lecturerName, callback) => db.query('SELECT * FROM reports WHERE lecturerName = ? ORDER BY date DESC', [lecturerName], callback),
  updateFeedback: (id, feedback, callback) => db.query('UPDATE reports SET feedback = ? WHERE id = ?', [feedback, id], callback),
  updateRating: (id, rating, callback) => db.query('UPDATE reports SET rating = ? WHERE id = ?', [rating, id], callback)
};

module.exports = Report;
