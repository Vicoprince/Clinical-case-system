# Clinical Case File System

A MERN-stack patient case management tool: structured intake across the 7 clinical domains
(vitals, hematology, metabolic, hepatic/renal, endocrine/lipid, inflammation, imaging), file
uploads for labs/scans, and AI-assisted pattern-flagging on every visit — always framed as
decision support for the clinician to review, never an autonomous diagnosis.

Built as a single-clinician tool: one login, one case-file database, deployed as one Vercel
project.

---

## Stack

- **Frontend**: React (Vite) + Tailwind, deployed as a static build
- **Backend**: Express, deployed as a Vercel serverless function (`api/index.js`)
- **Database**: MongoDB Atlas (via Mongoose)
- **File storage**: Cloudinary (chosen over local disk because Vercel serverless functions have
  no persistent filesystem — anything written to disk disappears after the request ends)
- **AI analysis**: Claude API (`claude-sonnet-5`), called server-side with a system prompt built
  from the same 7-domain checklist used in the intake form
- **Auth**: JWT, single clinician account

---

## 1.  Local setup

```bash
# from the project root
npm install                 # installs backend deps
cd client && npm install    # installs frontend deps
cd ..
```

Run the backend and frontend in two terminals:
```bash
npm run dev            # backend on http://localhost:5000
cd client && npm run dev   # frontend on http://localhost:5173 (proxies /api to :5000)
```

## 2. Project structure

```
clinical-case-system/
  api/
    index.js              # Express app, exported for Vercel
    lib/
      db.js                # cached Mongoose connection (serverless-safe)
      cloudinary.js         # file upload storage config
      aiAnalysis.js         # Claude API call + 7-domain system prompt
    middleware/auth.js       # JWT verification
    models/                  # Clinician, Patient, Submission, AISummary
    routes/                  # auth, patients, submissions, analysis
  client/
    src/
      pages/                 # Login, Dashboard, PatientIntake, CaseFile
      components/             # NewVisitForm, DomainStatusRow, ProtectedRoute
      api/client.js            # axios instance with auth token injection
  vercel.json
  local-server.js            # local dev entry point (not used by Vercel)
```

---

## 3. Design and safety notes

- **Every AI summary carries a standing disclaimer** — "AI-assisted pattern flagging — not a
  diagnosis. For clinician review only." — baked into the prompt itself, so it can't be dropped
  even if this data is exported elsewhere later.
- **The clinician sign-off is a first-class field.** Each AI summary sits unreviewed until you
  explicitly mark it reviewed on the case file page — this keeps a clear audit trail of what's
  been read and signed off versus what's still pending.
- **Cost.** The Anthropic API is pay-as-you-go, not free. Sonnet 5 (used here) runs an introductory
  $2/$10 per million input/output tokens through August 31, 2026 (standard $3/$15 after that).
  Each visit analysis is a few thousand tokens, so expect roughly $0.01-0.03 per patient visit —
  at real-world usage volumes for a single-clinician tool, the gap between this and a cheaper
  model like Haiku is a matter of cents per month, not worth trading away reasoning quality for
  on a tool that's flagging cross-domain clinical patterns.
- **Dietary & herbal considerations.** Each analysis also suggests locally-available meals and
  herbs tied to the flagged findings, cross-checked against the patient's current medications for
  known interactions (e.g. herbs affecting bleeding time alongside anticoagulants, high-potassium
  foods in renal impairment). Herbs are described in food-preparation terms, never as a dosed
  supplement — dosing safety stays a clinical judgment call. Like everything else here, this is a
  discussion starting point for you and the patient, not a protocol handed to them directly.
- **A note on Sonnet 5's "adaptive thinking."** Sonnet 5 reasons privately before answering, on by
  default, and that reasoning shares the same token budget as `max_tokens`. `aiAnalysis.js` sets
  `max_tokens: 4096` and `output_config: { effort: 'medium' }` to leave enough headroom for both
  the thinking and the actual JSON response — if you ever see "No text content returned" again,
  check the server logs for `stop_reason`; `"max_tokens"` means thinking ate the whole budget and
  either `max_tokens` needs raising further or `effort` needs lowering.
- **Patient data and NDPR.** Nigeria's Data Protection Regulation applies to patient health data.
  Practically, that means: keep the `SETUP_SECRET` and `JWT_SECRET` private, don't make the
  Cloudinary folder public, and be deliberate about who has the login.
- **Imaging is stored and displayed, not visually interpreted by the AI.** The AI only reasons
  over the radiologist's written impression, not the pixels of an X-ray/scan — actual image
  interpretation should stay with a radiologist or the clinician.

---

## 4. Extending this

- Add a "Follow-up reminder" field to compare a submission's trend flag against a target
  next-visit date
- Add PDF export of a case file (reuses the same domain sections)
- Add multi-clinician support later by relaxing the single-account assumption in `auth.js`,
  should this ever need to serve more than one user
