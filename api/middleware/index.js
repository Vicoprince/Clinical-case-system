const express = require('express');
const cors = require('cors');
const connectDB = require('../lib/db');

const authRoutes = require('../routes/auth');
const patientRoutes = require('../routes/patients');
const submissionRoutes = require('../routes/submissions');
const analysisRoutes = require('../routes/analysis');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure a DB connection exists before handling any request. Awaiting here
// (rather than at module load) is what prevents the classic Vercel+Express
// "headers already sent" class of bug — every request explicitly waits for
// its own connection state before routes run.
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ error: 'Database connection failed', details: err.message });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/analysis', analysisRoutes);

// Centralized error handler as a safety net for anything not caught in routes
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error' });
});

module.exports = app;
