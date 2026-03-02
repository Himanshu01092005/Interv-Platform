// ⚠️ MUST be first — load .env before anything else reads process.env
const dotenv = require("dotenv");
dotenv.config();

// Require packages
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const connectDB = require("./config/db");
const session = require('express-session');
const passport = require('./config/passport');

// Use Google DNS to resolve MongoDB SRV records (fixes DNS issues on restricted networks)
dns.setServers(['8.8.8.8', '8.8.4.4']);

connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: true,          // allow any origin during development
  credentials: true,
}));
app.use(express.json());
// Session — passport needs this internally for OAuth flow
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());


// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/rounds', require('./routes/rounds'));
app.use('/api/results', require('./routes/results'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/seed', require('./routes/seedCompanies'));  // one-time data migration

// Test Route
app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});







