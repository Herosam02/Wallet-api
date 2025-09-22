// routes/transactions.js
const express = require('express');
const passport = require('passport');
const { pool } = require('../config/db');


const router = express.Router();
const auth = passport.authenticate('jwt', { session: false });

router.get('/history', auth, async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '20', 10);
  const offset = (page - 1) * limit;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT ? OFFSET ?",
      [req.user.id, limit, offset]
    );
    const [countRows] = await pool.query("SELECT COUNT(*) as count FROM transactions WHERE user_id = ?", [req.user.id]);

    res.json({ total: countRows[0].count, page, per_page: limit, transactions: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
