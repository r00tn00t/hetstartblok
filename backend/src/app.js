const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

app.use((req, res) => res.status(404).json({ message: 'Route niet gevonden' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(', ') });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Ongeldig ID-formaat' });
  if (err.code === 11000) return res.status(409).json({ message: 'Deze waarde bestaat al' });
  res.status(err.statusCode || 500).json({ message: err.message || 'Serverfout' });
});

module.exports = app;
