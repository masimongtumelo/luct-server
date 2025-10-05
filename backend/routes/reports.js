const express = require('express');
const Report = require('../models/Report');
const router = express.Router();

// Create a new report
router.post('/', (req, res) => {
  Report.create(req.body, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Report created', reportId: result.insertId });
  });
});

// Get all reports
router.get('/', (req, res) => {
  Report.findAll((err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Get reports by lecturer
router.get('/:lecturerName', (req, res) => {
  Report.findByLecturer(req.params.lecturerName, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Update feedback
router.put('/feedback/:id', (req, res) => {
  const { feedback } = req.body;
  Report.updateFeedback(req.params.id, feedback, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Feedback updated' });
  });
});

// Update rating
router.put('/rating/:id', (req, res) => {
  const { rating } = req.body;
  Report.updateRating(req.params.id, rating, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Rating updated' });
  });
});

module.exports = router;
