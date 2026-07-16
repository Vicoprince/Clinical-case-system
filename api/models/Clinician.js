const mongoose = require('mongoose');

const ClinicianSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Clinician || mongoose.model('Clinician', ClinicianSchema);
