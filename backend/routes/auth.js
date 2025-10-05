const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const router = express.Router();

// Register
router.post('/register', (req, res) => {
  const { name, password, role } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  User.create({ name, password: hash, role }, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'User registered successfully!', userId: result.insertId });
  });
});

// Login
router.post('/login', (req, res) => {
  const { name, password } = req.body;

  User.findByName(name, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = results[0];
    const match = bcrypt.compareSync(password, user.password);

    if (!match) return res.status(401).json({ error: 'Incorrect password' });

    res.json({ id: user.id, name: user.name, role: user.role });
  });
});

module.exports = router;
