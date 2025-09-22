// routes/wallet.js
const express = require('express');
const passport = require('passport');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/db');


const router = express.Router();
const auth = passport.authenticate('jwt', { session: false });

// Balance
router.get('/balance', auth, (req, res) => {
  res.json({ wallet_balance: parseFloat(req.user.wallet_balance) });
});

// Fund
router.post('/fund', auth, [
  body('amount').isFloat({ gt: 0 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const amount = parseFloat(req.body.amount);
  const description = req.body.description || 'Wallet funding';

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query("SELECT wallet_balance FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    if (rows.length === 0) throw new Error("User not found");

    let newBalance = parseFloat(rows[0].wallet_balance) + amount;
    await conn.query("UPDATE users SET wallet_balance=? WHERE id=?", [newBalance, req.user.id]);

    const [tx] = await conn.query(
      "INSERT INTO transactions (user_id, type, amount, description, balance_after) VALUES (?,?,?,?,?)",
      [req.user.id, 'credit', amount, description, newBalance]
    );

    await conn.commit();
    res.json({ message: 'Wallet funded', wallet_balance: newBalance, transaction_id: tx.insertId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});

// Withdraw
router.post('/withdraw', auth, [
  body('amount').isFloat({ gt: 0 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const amount = parseFloat(req.body.amount);
  const description = req.body.description || 'Wallet withdrawal';

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query("SELECT wallet_balance FROM users WHERE id = ? FOR UPDATE", [req.user.id]);
    if (rows.length === 0) throw new Error("User not found");

    let currentBalance = parseFloat(rows[0].wallet_balance);
    if (currentBalance < amount) {
      await conn.rollback();
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    let newBalance = currentBalance - amount;
    await conn.query("UPDATE users SET wallet_balance=? WHERE id=?", [newBalance, req.user.id]);

    const [tx] = await conn.query(
      "INSERT INTO transactions (user_id, type, amount, description, balance_after) VALUES (?,?,?,?,?)",
      [req.user.id, 'debit', amount, description, newBalance]
    );

    await conn.commit();
    res.json({ message: 'Withdraw successful', wallet_balance: newBalance, transaction_id: tx.insertId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});

module.exports = router;
