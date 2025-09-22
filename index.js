// server.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const passport = require('passport');
const { connectDB } = require('./config/db'); // Import connectDB
require('./config/passport')(passport);

const authRoutes = require('./routes/auth');
const walletRoutes = require('./routes/wallet');
const txRoutes = require('./routes/transactions');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use(passport.initialize());

app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/transactions', txRoutes);

app.get('/', (req, res) => res.json({ message: 'Wallet SQL API running' }));

const PORT = process.env.PORT || 5000;

// Start server only after DB connects
(async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
})();
