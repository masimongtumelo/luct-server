const express = require('express');
const Lecture = require('../models/Lecture');
const router = express.Router();

// Create lecture
router.post('/', (req, res) => {
  Lecture.create(req.body, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Lecture created', lectureId: result.insertId });
  });
});

// Get all lectures
router.get('/', (req, res) => {
  Lecture.findAll((err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Update lecture
router.put('/:id', (req, res) => {
  Lecture.update(req.params.id, req.body, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Lecture updated' });
  });
});

module.exports = router;
