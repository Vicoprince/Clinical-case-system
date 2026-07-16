const express = require('express');
const Submission = require('../models/Submission');
const AISummary = require('../models/AISummary');
const requireAuth = require('../middleware/auth');
const { upload, uploadBufferToCloudinary } = require('../lib/cloudinary');
const { analyzeSubmission } = require('../lib/aiAnalysis');

const router = express.Router();
router.use(requireAuth);

// Accept up to 10 files under the field name "files", each tagged with a
// "labels" array (parallel array) sent from the client describing what each
// file is (e.g. "CBC Lab Report", "Chest X-ray").
const uploadFiles = upload.array('files', 10);

// Create a new submission (visit) for a patient, with optional file uploads,
// then automatically run AI pattern-flagging against it and prior visits.
router.post('/', uploadFiles, async (req, res) => {
  try {
    const body = JSON.parse(req.body.payload); // structured clinical fields as JSON string
    const labels = req.body.labels ? JSON.parse(req.body.labels) : [];

    // Stream each in-memory file up to Cloudinary before saving the submission
    const files = await Promise.all(
      (req.files || []).map(async (f, i) => {
        const folder = `clinical-case-files/${body.patient}`;
        const result = await uploadBufferToCloudinary(f.buffer, folder, f.originalname);
        return {
          label: labels[i] || f.originalname,
          url: result.secure_url,
          resourceType: result.resource_type,
        };
      })
    );

    const submission = await Submission.create({ ...body, files });

    // Pull prior submissions for this patient (oldest first) for trend analysis
    const priorSubmissions = await Submission.find({
      patient: submission.patient,
      _id: { $ne: submission._id },
    }).sort({ createdAt: 1 });

    let aiResult;
    try {
      aiResult = await analyzeSubmission(submission.toObject(), priorSubmissions.map((s) => s.toObject()));
    } catch (aiErr) {
      // Don't fail the whole submission if the AI call has an issue —
      // the clinical data is still saved, and analysis can be retried.
      aiResult = {
        flaggedDomains: [],
        summary: `AI analysis failed: ${aiErr.message}. You can retry analysis from the case file view.`,
        trend: '',
        missingData: '',
        disclaimer: 'AI-assisted pattern flagging — not a diagnosis. For clinician review only.',
      };
    }

    const aiSummary = await AISummary.create({
      patient: submission.patient,
      submission: submission._id,
      ...aiResult,
    });

    res.status(201).json({ submission, aiSummary });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// List all submissions for a patient, newest first
router.get('/patient/:patientId', async (req, res) => {
  const submissions = await Submission.find({ patient: req.params.patientId }).sort({ createdAt: -1 });
  res.json(submissions);
});

// Re-run AI analysis for an existing submission (e.g. after the first call failed)
router.post('/:id/reanalyze', async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  if (!submission) return res.status(404).json({ error: 'Submission not found' });

  const priorSubmissions = await Submission.find({
    patient: submission.patient,
    _id: { $ne: submission._id },
    createdAt: { $lt: submission.createdAt },
  }).sort({ createdAt: 1 });

  const aiResult = await analyzeSubmission(submission.toObject(), priorSubmissions.map((s) => s.toObject()));

  const aiSummary = await AISummary.findOneAndUpdate(
    { submission: submission._id },
    { ...aiResult },
    { new: true, upsert: true }
  );

  res.json(aiSummary);
});

module.exports = router;
