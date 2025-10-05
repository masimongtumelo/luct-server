const express = require('express');
const Course = require('../models/Course');
const router = express.Router();

// Create course
router.post('/', (req, res) => {
  Course.create(req.body, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Course created', courseId: result.insertId });
  });
});

// Get all courses
router.get('/', (req, res) => {
  Course.findAll((err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Update course
router.put('/:id', (req, res) => {
  Course.update(req.params.id, req.body, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Course updated' });
  });
});

module.exports = router;
