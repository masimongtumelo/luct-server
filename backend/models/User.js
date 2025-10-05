const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  create: ({ name, password, role }, callback) => {
    const query = 'INSERT INTO users (name, password, role) VALUES (?, ?, ?)';
    db.query(query, [name, password, role], callback);
  },

  findByName: (name, callback) => {
    const query = 'SELECT * FROM users WHERE name = ?';
    db.query(query, [name], callback);
  },

  getAll: (callback) => {
    const query = 'SELECT * FROM users';
    db.query(query, callback);
  }
};

module.exports = User;
