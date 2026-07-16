import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import DomainStatusRow from '../components/DomainStatusRow';
import NewVisitForm from '../components/NewVisitForm';

export default function CaseFile() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [summaries, setSummaries] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [showNewVisit, setShowNewVisit] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [{ data: p }, { data: subs }, { data: sums }] = await Promise.all([
      client.get(`/patients/${id}`),
      client.get(`/submissions/patient/${id}`),
      client.get(`/analysis/patient/${id}`),
    ]);
    setPatient(p);
    setSubmissions(subs);
    setSummaries(sums);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function markReviewed(summaryId, notes) {
    await client.put(`/analysis/${summaryId}/review`, { reviewerNotes: notes });
    loadAll();
  }

  function summaryFor(submissionId) {
    return summaries.find((s) => s.submission === submissionId || s.submission?._id === submissionId);
  }

  if (loading) return <div className="p-8 text-sm text-muted">Loading case file…</div>;
  if (!patient) return <div className="p-8 text-sm text-alert">Patient not found.</div>;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-4xl px-6 py-4">
          <Link to="/" className="text-sm text-muted hover:text-ink">← Back to dashboard</Link>
          <div className="mt-1 flex items-center justify-between">
            <div>
              <h1 className="font-display text-lg font-semibold text-ink">{patient.fullName}</h1>
              <p className="font-data text-xs text-muted">
                {patient.patientCode} · {patient.sex || '—'} ·{' '}
                {patient.dob ? new Date(patient.dob).toLocaleDateString() : 'DOB unknown'}
              </p>
            </div>
            <button
              onClick={() => setShowNewVisit((v) => !v)}
              className="rounded-md bg-trust px-4 py-2 text-sm font-medium text-white hover:bg-trust-dim"
            >
              {showNewVisit ? 'Close form' : '+ New visit'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {showNewVisit && (
          <div className="mb-8">
            <NewVisitForm
              patientId={id}
              onCancel={() => setShowNewVisit(false)}
              onSaved={() => {
                setShowNewVisit(false);
                loadAll();
              }}
            />
          </div>
        )}

        {submissions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-surface p-12 text-center">
            <p className="text-sm text-muted">No visits recorded yet. Add the first visit to start the case file.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {submissions.map((sub) => {
              const summary = summaryFor(sub._id);
              return (
                <div key={sub._id} className="rounded-xl border border-line bg-surface p-6 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink">{sub.visitType}</p>
                      <p className="text-xs text-muted">{new Date(sub.createdAt).toLocaleString()}</p>
                    </div>
                    {sub.chiefComplaint && (
                      <p className="max-w-xs text-right text-sm text-muted">"{sub.chiefComplaint}"</p>
                    )}
                  </div>

                  {summary && (
                    <>
                      <DomainStatusRow flagged={summary.flaggedDomains} />
                      <p className="mt-3 text-sm leading-relaxed text-ink">{summary.summary}</p>
                      {summary.trend && (
                        <p className="mt-2 text-sm italic text-muted">Trend: {summary.trend}</p>
                      )}
                      {summary.missingData && (
                        <p className="mt-2 text-xs text-muted">Missing data: {summary.missingData}</p>
                      )}
                      <p className="mt-3 text-xs font-medium text-flag">{summary.disclaimer}</p>

                      {summary.dietaryConsiderations && (
                        <div className="mt-4 rounded-lg border border-action/20 bg-action/5 p-4">
                          <p className="mb-2 font-display text-xs font-semibold uppercase tracking-wide text-action">
                            Dietary & herbal considerations
                          </p>

                          {summary.dietaryConsiderations.meals?.length > 0 && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-muted">Meals</p>
                              <ul className="mt-1 list-inside list-disc text-sm text-ink">
                                {summary.dietaryConsiderations.meals.map((m, i) => (
                                  <li key={i}>{m}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {summary.dietaryConsiderations.herbs?.length > 0 && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-muted">Herbs</p>
                              <ul className="mt-1 list-inside list-disc text-sm text-ink">
                                {summary.dietaryConsiderations.herbs.map((h, i) => (
                                  <li key={i}>{h}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {summary.dietaryConsiderations.interactionWarnings?.length > 0 && (
                            <div className="mt-3 rounded-md border border-alert/30 bg-alert/5 p-3">
                              <p className="mb-1 text-xs font-semibold text-alert">⚠ Interaction warnings</p>
                              <ul className="list-inside list-disc text-sm text-alert">
                                {summary.dietaryConsiderations.interactionWarnings.map((w, i) => (
                                  <li key={i}>{w}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {summary.dietaryDisclaimer && (
                            <p className="mt-3 text-xs font-medium text-action">{summary.dietaryDisclaimer}</p>
                          )}
                        </div>
                      )}

                      <div className="mt-4 border-t border-line pt-3">
                        {summary.reviewedByClinician ? (
                          <p className="text-xs text-action">
                            ✓ Reviewed{summary.reviewedAt ? ` on ${new Date(summary.reviewedAt).toLocaleDateString()}` : ''}
                            {summary.reviewerNotes ? ` — "${summary.reviewerNotes}"` : ''}
                          </p>
                        ) : (
                          <ReviewControl onSubmit={(notes) => markReviewed(summary._id, notes)} />
                        )}
                      </div>
                    </>
                  )}

                  {sub.files?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                      {sub.files.map((f, i) => (
                        <a
                          key={i}
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-trust hover:text-trust"
                        >
                          📎 {f.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function ReviewControl({ onSubmit }) {
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleClick() {
    setSaving(true);
    await onSubmit(notes);
    setSaving(false);
  }

  return (
    <div className="flex items-center gap-2">
      <input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Reviewer notes (optional)"
        className="input flex-1 text-xs"
      />
      <button
        onClick={handleClick}
        disabled={saving}
        className="whitespace-nowrap rounded-md bg-action px-3 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Mark reviewed'}
      </button>
    </div>
  );
}
