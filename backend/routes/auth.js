const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');

// ─── SIGNUP ───────────────────────────────────────────────
// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  const { name, phone, village, password } = req.body;

  // --- Validation ---
  if (!name || !phone || !village || !password) {
    return res.status(400).json({ message: 'All fields are required.' });
  }
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return res.status(400).json({ message: 'Password must contain at least one special character.' });
  }

  try {
    // Check if phone already exists
    const existing = await pool.query('SELECT id FROM farmers WHERE phone = $1', [phone]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'This phone number is already registered.' });
    }

    // Hash password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert farmer
    const result = await pool.query(
      'INSERT INTO farmers (name, phone, village, password) VALUES ($1, $2, $3, $4) RETURNING id, name, phone, village, created_at',
      [name.trim(), phone, village.trim(), hashedPassword]
    );

    const farmer = result.rows[0];

    // Generate JWT
    const token = jwt.sign(
      { id: farmer.id, phone: farmer.phone },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Signup successful!',
      token,
      farmer: { id: farmer.id, name: farmer.name, phone: farmer.phone, village: farmer.village, created_at: farmer.created_at }
    });

  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─── LOGIN ────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ message: 'Phone and password are required.' });
  }

  try {
    // Find farmer by phone
    const result = await pool.query('SELECT * FROM farmers WHERE phone = $1', [phone]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid phone number or password.' });
    }

    const farmer = result.rows[0];

    // Compare password with hash
    const isMatch = await bcrypt.compare(password, farmer.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid phone number or password.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: farmer.id, phone: farmer.phone },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      farmer: { id: farmer.id, name: farmer.name, phone: farmer.phone, village: farmer.village, created_at: farmer.created_at }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

module.exports = router;
