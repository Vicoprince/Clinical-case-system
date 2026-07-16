const mongoose = require('mongoose');

const AISummarySchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },

    flaggedDomains: [String],
    summary: String,
    trend: String,
    missingData: String,
    disclaimer: {
      type: String,
      default: 'AI-assisted pattern flagging — not a diagnosis. For clinician review only.',
    },

    dietaryConsiderations: {
      meals: [String],
      herbs: [String],
      interactionWarnings: [String],
    },
    dietaryDisclaimer: {
      type: String,
      default:
        'General dietary/herbal starting points for clinician-patient discussion — not a prescribed protocol. Always confirm against the patient\'s full medication list and condition before recommending.',
    },

    reviewedByClinician: { type: Boolean, default: false },
    reviewerNotes: String,
    reviewedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.models.AISummary || mongoose.model('AISummary', AISummarySchema);
