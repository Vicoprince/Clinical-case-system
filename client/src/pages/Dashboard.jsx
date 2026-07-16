import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../api/client';

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const clinicianName = localStorage.getItem('clinician_name');

  useEffect(() => {
    client
      .get('/patients')
      .then(({ data }) => setPatients(data))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem('clinician_token');
    localStorage.removeItem('clinician_name');
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="font-display text-lg font-semibold text-ink">Clinical Case Files</h1>
            <p className="text-sm text-muted">Signed in as {clinicianName || 'Clinician'}</p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/patients/new"
              className="rounded-md bg-trust px-4 py-2 text-sm font-medium text-white hover:bg-trust-dim"
            >
              + New patient
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-canvas"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {loading ? (
          <p className="text-sm text-muted">Loading patients…</p>
        ) : patients.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-surface p-12 text-center">
            <p className="text-sm text-muted">No patients yet. Add your first patient to open a case file.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {patients.map((p) => (
              <Link
                key={p._id}
                to={`/patients/${p._id}`}
                className="flex items-center justify-between rounded-lg border border-line bg-surface px-5 py-4 transition hover:border-trust/40"
              >
                <div>
                  <p className="font-medium text-ink">{p.fullName}</p>
                  <p className="font-data text-xs text-muted">{p.patientCode}</p>
                </div>
                <div className="text-right text-sm text-muted">
                  <p>{p.sex || '—'}</p>
                  <p>Opened {new Date(p.caseOpenedDate).toLocaleDateString()}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
