const db = require('../config/db');

const Lecture = {
  create: (lecture, callback) => {
    const { lectureName, courseId, date, time } = lecture;
    db.query('INSERT INTO lectures (lectureName, courseId, date, time) VALUES (?, ?, ?, ?)', [lectureName, courseId, date, time], callback);
  },
  findAll: (callback) => db.query('SELECT * FROM lectures', callback),
  update: (id, lecture, callback) => {
    const { lectureName, courseId, date, time } = lecture;
    db.query('UPDATE lectures SET lectureName=?, courseId=?, date=?, time=? WHERE id=?', [lectureName, courseId, date, time, id], callback);
  }
};

module.exports = Lecture;
