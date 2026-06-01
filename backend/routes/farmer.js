const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const authMiddleware = require('../middleware/auth');

// All farmer routes are protected
router.use(authMiddleware);

// ─── GET PROFILE ──────────────────────────────────────────
// GET /api/farmer/profile
router.get('/profile', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, phone, village, created_at FROM farmers WHERE id = $1',
      [req.farmer.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Farmer not found.' });
    }
    res.json({ farmer: result.rows[0] });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── UPDATE PROFILE ───────────────────────────────────────
// PUT /api/farmer/profile
// Requires currentPassword to confirm identity before saving changes
router.put('/profile', async (req, res) => {
  const { name, village, currentPassword } = req.body;

  if (!name || !village) {
    return res.status(400).json({ message: 'Name and village are required.' });
  }
  if (!currentPassword) {
    return res.status(400).json({ message: 'Current password is required to save changes.' });
  }

  try {
    // Verify current password
    const farmerResult = await pool.query('SELECT password FROM farmers WHERE id = $1', [req.farmer.id]);
    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ message: 'Farmer not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, farmerResult.rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    // Update name and village only
    const updateQuery = `
      UPDATE farmers SET name = $1, village = $2
      WHERE id = $3
      RETURNING id, name, phone, village, created_at
    `;
    const queryParams = [name.trim(), village.trim(), req.farmer.id];

    const result = await pool.query(updateQuery, queryParams);
    res.json({
      message: 'Profile updated successfully!',
      farmer: result.rows[0]
    });

  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── CHANGE PASSWORD ──────────────────────────────────────
// PUT /api/farmer/password
// Separate endpoint for password changes
router.put('/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
    return res.status(400).json({ message: 'New password must contain at least one special character.' });
  }

  try {
    // Verify current password
    const farmerResult = await pool.query('SELECT password FROM farmers WHERE id = $1', [req.farmer.id]);
    if (farmerResult.rows.length === 0) {
      return res.status(404).json({ message: 'Farmer not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, farmerResult.rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    // Hash and update new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE farmers SET password = $1 WHERE id = $2', [hashedPassword, req.farmer.id]);

    res.json({ message: 'Password changed successfully!' });

  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
