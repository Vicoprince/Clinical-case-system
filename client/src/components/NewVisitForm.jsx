import { useState } from 'react';
import client from '../api/client';

const emptyForm = {
  visitType: 'New case',
  chiefComplaint: '',
  currentMedications: '',
  vitals: { bloodPressure: '', heartRate: '', temperatureC: '', respiratoryRate: '', spo2: '', weightKg: '', bmi: '' },
  hematology: { hemoglobin: '', hematocrit: '', mcv: '', rdw: '', reticulocyte: '', wbcDifferential: '', plateletCount: '', ptInr: '', aptt: '' },
  metabolic: { sodium: '', chloride: '', bun: '', potassium: '', magnesium: '', calcium: '', anionGap: '', bicarbonate: '' },
  hepaticRenal: { creatinine: '', egfr: '', bunCreatinineRatio: '', alt: '', ast: '', alp: '', ggt: '', totalProtein: '', albumin: '', bilirubinTotal: '', bilirubinDirect: '', bilirubinIndirect: '' },
  endocrineLipid: { fastingGlucose: '', hba1c: '', fastingInsulin: '', tsh: '', freeT4: '', freeT3: '', morningCortisol: '', acth: '', totalCholesterol: '', triglycerides: '', ldl: '', hdl: '', apoB: '' },
  inflammation: { hsCrp: '', esr: '', ana: '', rf: '', antiCcp: '', ldh: '', ck: '' },
  imaging: { modality: '', radiologistImpression: '' },
  confounders: '',
};

const SECTIONS = [
  { key: 'vitals', title: '1. Vital Signs & Core Homeostasis', fields: [
    ['bloodPressure', 'Blood pressure', 'text'], ['heartRate', 'Heart rate (bpm)', 'number'],
    ['temperatureC', 'Temperature (°C)', 'number'], ['respiratoryRate', 'Respiratory rate', 'number'],
    ['spo2', 'SpO₂ (%)', 'number'], ['weightKg', 'Weight (kg)', 'number'], ['bmi', 'BMI', 'number'],
  ]},
  { key: 'hematology', title: '2. Hematology & Oxygen Transport', fields: [
    ['hemoglobin', 'Hemoglobin', 'number'], ['hematocrit', 'Hematocrit', 'number'], ['mcv', 'MCV', 'number'],
    ['rdw', 'RDW', 'number'], ['reticulocyte', 'Reticulocyte count', 'number'],
    ['wbcDifferential', 'WBC differential', 'text'], ['plateletCount', 'Platelet count', 'number'],
    ['ptInr', 'PT/INR', 'text'], ['aptt', 'aPTT', 'text'],
  ]},
  { key: 'metabolic', title: '3. Metabolic, Electrolyte & Fluid Balance', fields: [
    ['sodium', 'Sodium', 'number'], ['chloride', 'Chloride', 'number'], ['bun', 'BUN', 'number'],
    ['potassium', 'Potassium', 'number'], ['magnesium', 'Magnesium', 'number'], ['calcium', 'Calcium', 'number'],
    ['anionGap', 'Anion gap', 'number'], ['bicarbonate', 'Bicarbonate', 'number'],
  ]},
  { key: 'hepaticRenal', title: '4. Hepatic & Renal Function', fields: [
    ['creatinine', 'Creatinine', 'number'], ['egfr', 'eGFR', 'number'], ['bunCreatinineRatio', 'BUN:Creatinine', 'number'],
    ['alt', 'ALT', 'number'], ['ast', 'AST', 'number'], ['alp', 'ALP', 'number'], ['ggt', 'GGT', 'number'],
    ['totalProtein', 'Total protein', 'number'], ['albumin', 'Albumin', 'number'],
    ['bilirubinTotal', 'Bilirubin (total)', 'number'], ['bilirubinDirect', 'Bilirubin (direct)', 'number'],
    ['bilirubinIndirect', 'Bilirubin (indirect)', 'number'],
  ]},
  { key: 'endocrineLipid', title: '5. Endocrine, Glycemic & Lipid Biomarkers', fields: [
    ['fastingGlucose', 'Fasting glucose', 'number'], ['hba1c', 'HbA1c', 'number'],
    ['fastingInsulin', 'Fasting insulin', 'number'], ['tsh', 'TSH', 'number'], ['freeT4', 'Free T4', 'number'],
    ['freeT3', 'Free T3', 'number'], ['morningCortisol', 'Morning cortisol', 'number'], ['acth', 'ACTH', 'number'],
    ['totalCholesterol', 'Total cholesterol', 'number'], ['triglycerides', 'Triglycerides', 'number'],
    ['ldl', 'LDL-C', 'number'], ['hdl', 'HDL-C', 'number'], ['apoB', 'ApoB', 'number'],
  ]},
  { key: 'inflammation', title: '6. Systemic Inflammation & Immune Activation', fields: [
    ['hsCrp', 'hs-CRP', 'number'], ['esr', 'ESR', 'number'], ['ana', 'ANA', 'text'], ['rf', 'RF', 'text'],
    ['antiCcp', 'Anti-CCP', 'text'], ['ldh', 'LDH', 'number'], ['ck', 'CK', 'number'],
  ]},
];

export default function NewVisitForm({ patientId, onSaved, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]); // { file, label }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function updateSection(section, field, value) {
    setForm((f) => ({ ...f, [section]: { ...f[section], [field]: value } }));
  }

  function addFile(e) {
    const picked = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...picked.map((file) => ({ file, label: file.name }))]);
  }

  function updateFileLabel(index, label) {
    setFiles((prev) => prev.map((f, i) => (i === index ? { ...f, label } : f)));
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('payload', JSON.stringify({ ...form, patient: patientId }));
      fd.append('labels', JSON.stringify(files.map((f) => f.label)));
      files.forEach((f) => fd.append('files', f.file));

      const { data } = await client.post('/submissions', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSaved(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this visit.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-surface p-6 shadow-sm">
      {error && (
        <div className="mb-4 rounded-md border border-alert/30 bg-alert/5 px-3 py-2 text-sm text-alert">{error}</div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Visit type</label>
          <select
            value={form.visitType}
            onChange={(e) => setForm((f) => ({ ...f, visitType: e.target.value }))}
            className="input"
          >
            <option>New case</option>
            <option>Follow-up</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Current medications</label>
          <input
            value={form.currentMedications}
            onChange={(e) => setForm((f) => ({ ...f, currentMedications: e.target.value }))}
            className="input"
          />
        </div>
        <div className="col-span-2">
          <label className="mb-1 block text-sm font-medium text-ink">Chief complaint</label>
          <textarea
            value={form.chiefComplaint}
            onChange={(e) => setForm((f) => ({ ...f, chiefComplaint: e.target.value }))}
            className="input h-16"
          />
        </div>
      </div>

      {SECTIONS.map((section) => (
        <fieldset key={section.key} className="mb-6 border-t border-line pt-4">
          <legend className="mb-3 font-display text-sm font-semibold text-trust">{section.title}</legend>
          <div className="grid grid-cols-3 gap-3">
            {section.fields.map(([field, label, type]) => (
              <div key={field}>
                <label className="mb-1 block text-xs font-medium text-muted">{label}</label>
                <input
                  type={type}
                  value={form[section.key][field]}
                  onChange={(e) => updateSection(section.key, field, e.target.value)}
                  className="input font-data"
                />
              </div>
            ))}
          </div>
        </fieldset>
      ))}

      <fieldset className="mb-6 border-t border-line pt-4">
        <legend className="mb-3 font-display text-sm font-semibold text-trust">7. Imaging & Scans</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Modality</label>
            <select
              value={form.imaging.modality}
              onChange={(e) => updateSection('imaging', 'modality', e.target.value)}
              className="input"
            >
              <option value="">Select…</option>
              <option>X-ray</option>
              <option>Ultrasound</option>
              <option>CT</option>
              <option>MRI</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Radiologist's impression</label>
            <input
              value={form.imaging.radiologistImpression}
              onChange={(e) => updateSection('imaging', 'radiologistImpression', e.target.value)}
              className="input"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="mb-6 border-t border-line pt-4">
        <legend className="mb-3 font-display text-sm font-semibold text-trust">Clinical context</legend>
        <label className="mb-1 block text-xs font-medium text-muted">
          Known confounders (recent meds, diet, exertion, dehydration at draw)
        </label>
        <textarea
          value={form.confounders}
          onChange={(e) => setForm((f) => ({ ...f, confounders: e.target.value }))}
          className="input h-16"
        />
      </fieldset>

      <fieldset className="mb-6 border-t border-line pt-4">
        <legend className="mb-3 font-display text-sm font-semibold text-trust">Attach files</legend>
        <input type="file" multiple onChange={addFile} className="mb-3 text-sm" />
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={f.label}
                  onChange={(e) => updateFileLabel(i, e.target.value)}
                  className="input flex-1 text-xs"
                  placeholder="e.g. CBC Lab Report, Chest X-ray"
                />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="rounded-md border border-line px-2 py-1 text-xs text-muted hover:text-alert"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </fieldset>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-md bg-trust py-2.5 text-sm font-medium text-white hover:bg-trust-dim disabled:opacity-60"
        >
          {saving ? 'Saving and running analysis…' : 'Save visit & run AI analysis'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-line px-4 py-2.5 text-sm font-medium text-muted hover:bg-canvas"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
