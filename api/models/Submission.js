const mongoose = require('mongoose');

const FileRefSchema = new mongoose.Schema(
  {
    label: String, // e.g. "CBC Lab Report", "Chest X-ray"
    url: String,
    resourceType: String, // image | raw (pdf) etc, from Cloudinary
  },
  { _id: false }
);

const SubmissionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    visitType: { type: String, enum: ['New case', 'Follow-up'], default: 'New case' },
    chiefComplaint: String,
    currentMedications: String,

    vitals: {
      bloodPressure: String,
      heartRate: Number,
      temperatureC: Number,
      respiratoryRate: Number,
      spo2: Number,
      weightKg: Number,
      bmi: Number,
    },

    hematology: {
      hemoglobin: Number,
      hematocrit: Number,
      mcv: Number,
      rdw: Number,
      reticulocyte: Number,
      wbcDifferential: String,
      plateletCount: Number,
      ptInr: String,
      aptt: String,
    },

    metabolic: {
      sodium: Number,
      chloride: Number,
      bun: Number,
      potassium: Number,
      magnesium: Number,
      calcium: Number,
      anionGap: Number,
      bicarbonate: Number,
    },

    hepaticRenal: {
      creatinine: Number,
      egfr: Number,
      bunCreatinineRatio: Number,
      alt: Number,
      ast: Number,
      alp: Number,
      ggt: Number,
      totalProtein: Number,
      albumin: Number,
      bilirubinTotal: Number,
      bilirubinDirect: Number,
      bilirubinIndirect: Number,
    },

    endocrineLipid: {
      fastingGlucose: Number,
      hba1c: Number,
      fastingInsulin: Number,
      tsh: Number,
      freeT4: Number,
      freeT3: Number,
      morningCortisol: Number,
      acth: Number,
      totalCholesterol: Number,
      triglycerides: Number,
      ldl: Number,
      hdl: Number,
      apoB: Number,
    },

    inflammation: {
      hsCrp: Number,
      esr: Number,
      ana: String,
      rf: String,
      antiCcp: String,
      ldh: Number,
      ck: Number,
    },

    imaging: {
      modality: { type: String, enum: ['X-ray', 'Ultrasound', 'CT', 'MRI', 'Other', null] },
      radiologistImpression: String,
    },

    confounders: String, // meds, diet, exertion, dehydration at time of draw

    files: [FileRefSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);
