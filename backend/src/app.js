const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const app = express();

// Securityheaders
app.use(helmet());

// Rate limiting — max 100 req/15min globaal, 10 login-pogingen/15min
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false, message: { message: 'Te veel verzoeken, probeer het later opnieuw' } }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { message: 'Te veel inlogpogingen, probeer het over 15 minuten opnieuw' } }));
app.use('/api/auth/wachtwoord-vergeten', rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: { message: 'Te veel reset-verzoeken' } }));

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

// Multer-fouten afhandelen voor file-upload routes
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Bestand te groot (max 5 MB)' });
  next(err);
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/import', require('./routes/importRoutes'));
app.use('/api/badindeling', require('./routes/badindelingRoutes'));
app.use('/api/auditlog', require('./routes/auditRoutes'));
app.use('/api/aanwezigheid', require('./routes/aanwezigheidRoutes'));
app.use('/api/leerling-aanwezigheid', require('./routes/leerlingAanwezigheidRoutes'));
app.use('/api/ideeen', require('./routes/ideeRoutes'));
app.use('/api/rooster', require('./routes/roosterRoutes'));
app.use('/api/agenda', require('./routes/agendaRoutes'));
app.use('/api/berichten', require('./routes/berichtRoutes'));
app.use('/api/kennis', require('./routes/kennisRoutes'));
app.use('/api/diploma', require('./routes/diplomaRoutes'));

app.use((req, res) => res.status(404).json({ message: 'Route niet gevonden' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(', ') });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Ongeldig ID-formaat' });
  if (err.code === 11000) return res.status(409).json({ message: 'Deze waarde bestaat al' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Verzoek te groot' });
  res.status(err.statusCode || 500).json({ message: err.message || 'Serverfout' });
});

module.exports = app;
