// routes/auth.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');


const signToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Register
router.post('/register', [
  body('username').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { username, email, password } = req.body;

  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
    if (existing.length > 0) return res.status(400).json({ message: 'Email already registered' });

    const saltRounds = parseInt(process.env.SALT_ROUNDS, 10) || 10;
    const hashed = await bcrypt.hash(password, saltRounds);

    const [result] = await pool.query(
      "INSERT INTO users (username, email, password) VALUES (?,?,?)",
      [username, email.toLowerCase(), hashed]
    );

    const user = { id: result.insertId, username, email, wallet_balance: 0.00 };
    const token = signToken(user);
    res.status(201).json({ message: 'User created', token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail(),
  body('password').exists()
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  passport.authenticate('local', { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(400).json({ message: info?.message || 'Invalid credentials' });

    const token = signToken(user);
    res.json({ message: 'Login successful', token, user: { id: user.id, username: user.username, email: user.email, wallet_balance: user.wallet_balance } });
  })(req, res, next);
});

module.exports = router;
