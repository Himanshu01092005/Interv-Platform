// Require packages
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const connectDB = require("./config/db");

// Configure dotenv
const dotenv = require("dotenv");
dotenv.config();

// Use Google DNS to resolve MongoDB SRV records (fixes DNS issues on restricted networks)
dns.setServers(['8.8.8.8', '8.8.4.4']);

connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/rounds', require('./routes/rounds'));
app.use('/api/results', require('./routes/results'));
app.use('/api/payments', require('./routes/payments'));

// Test Route
app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});







