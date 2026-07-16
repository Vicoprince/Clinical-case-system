const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema(
  {
    patientCode: { type: String, required: true, unique: true }, // e.g. PT-0001
    fullName: { type: String, required: true },
    dob: { type: Date },
    sex: { type: String, enum: ['Male', 'Female'] },
    contact: { type: String },
    caseOpenedDate: { type: Date, default: Date.now },
    priorDiagnoses: { type: String },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Patient || mongoose.model('Patient', PatientSchema);
