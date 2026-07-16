import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import client from '../api/client';

const initialState = {
  patientCode: '',
  fullName: '',
  dob: '',
  sex: '',
  contact: '',
  priorDiagnoses: '',
  notes: '',
};

export default function PatientIntake() {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = await client.post('/patients', form);
      navigate(`/patients/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create patient record.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-2xl px-6 py-4">
          <Link to="/" className="text-sm text-muted hover:text-ink">← Back to dashboard</Link>
          <h1 className="mt-1 font-display text-lg font-semibold text-ink">New patient</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-8">
        <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-surface p-6 shadow-sm">
          {error && (
            <div className="mb-4 rounded-md border border-alert/30 bg-alert/5 px-3 py-2 text-sm text-alert">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Patient ID" required>
              <input
                required
                value={form.patientCode}
                onChange={(e) => update('patientCode', e.target.value)}
                placeholder="PT-0001"
                className="input"
              />
            </Field>
            <Field label="Full name" required>
              <input
                required
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Date of birth">
              <input type="date" value={form.dob} onChange={(e) => update('dob', e.target.value)} className="input" />
            </Field>
            <Field label="Sex">
              <select value={form.sex} onChange={(e) => update('sex', e.target.value)} className="input">
                <option value="">Select…</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </Field>
            <Field label="Contact" full>
              <input value={form.contact} onChange={(e) => update('contact', e.target.value)} className="input" />
            </Field>
            <Field label="Prior diagnoses / ongoing conditions" full>
              <textarea
                value={form.priorDiagnoses}
                onChange={(e) => update('priorDiagnoses', e.target.value)}
                className="input h-20"
              />
            </Field>
            <Field label="Notes" full>
              <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input h-20" />
            </Field>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full rounded-md bg-trust py-2.5 text-sm font-medium text-white hover:bg-trust-dim disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create patient record'}
          </button>
        </form>
      </main>
    </div>
  );
}

function Field({ label, required, full, children }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="mb-1 block text-sm font-medium text-ink">
        {label} {required && <span className="text-alert">*</span>}
      </label>
      {children}
    </div>
  );
}
