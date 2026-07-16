const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Clinician = require('../models/Clinician');

const router = express.Router();

// One-time setup route to create the single clinician account.
// Protect this in production by removing it (or checking a setup secret)
// once the account has been created — see README.
router.post('/setup', async (req, res) => {
  try {
    const existing = await Clinician.countDocuments();
    if (existing > 0) {
      return res.status(403).json({ error: 'A clinician account already exists.' });
    }

    const { name, email, password, setupSecret } = req.body;
    if (setupSecret !== process.env.SETUP_SECRET) {
      return res.status(403).json({ error: 'Invalid setup secret.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const clinician = await Clinician.create({ name, email, passwordHash });

    res.status(201).json({ id: clinician._id, email: clinician.email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const clinician = await Clinician.findOne({ email: email?.toLowerCase() });
    if (!clinician) return res.status(401).json({ error: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, clinician.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { id: clinician._id, email: clinician.email },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ token, clinician: { id: clinician._id, name: clinician.name, email: clinician.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
