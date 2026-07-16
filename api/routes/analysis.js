const express = require('express');
const AISummary = require('../models/AISummary');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// All AI summaries for a patient, newest first
router.get('/patient/:patientId', async (req, res) => {
  const summaries = await AISummary.find({ patient: req.params.patientId }).sort({ createdAt: -1 });
  res.json(summaries);
});

// Clinician marks a summary as reviewed, with optional notes
router.put('/:id/review', async (req, res) => {
  const { reviewerNotes } = req.body;
  const summary = await AISummary.findByIdAndUpdate(
    req.params.id,
    { reviewedByClinician: true, reviewerNotes, reviewedAt: new Date() },
    { new: true }
  );
  if (!summary) return res.status(404).json({ error: 'Summary not found' });
  res.json(summary);
});

module.exports = router;
