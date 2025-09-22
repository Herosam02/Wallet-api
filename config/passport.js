// config/passport.js
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const { pool } = require('./db');


module.exports = function(passport) {
  // Local strategy
  passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password',
    session: false
  }, async (email, password, done) => {
    try {
      const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
      if (rows.length === 0) return done(null, false, { message: 'Invalid email or password' });

      const user = rows[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) return done(null, false, { message: 'Invalid email or password' });

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  // JWT strategy
  const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET
  };

  passport.use(new JwtStrategy(opts, async (payload, done) => {
    try {
      const [rows] = await pool.query("SELECT id, username, email, wallet_balance FROM users WHERE id = ?", [payload.id]);
      if (rows.length > 0) return done(null, rows[0]);
      return done(null, false);
    } catch (err) {
      return done(err, false);
    }
  }));
};
