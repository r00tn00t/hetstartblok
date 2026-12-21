const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { stuurResetEmail } = require('../services/emailService');

const maakToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res, next) => {
  try {
    const { naam, email, wachtwoord } = req.body;
    if (!naam || !email || !wachtwoord) return res.status(400).json({ message: 'Naam, e-mail en wachtwoord zijn verplicht' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'E-mailadres al in gebruik' });
    const user = await User.create({ naam, email, wachtwoord, rol: 'vrijwilliger' });
    await AuditLog.create({ gebruiker: user._id, gebruikerNaam: user.naam, actie: 'aangemaakt', model: 'User', documentId: user._id, documentNaam: user.naam });
    res.status(201).json({ user, token: maakToken(user._id) });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  try {
    const { email, wachtwoord } = req.body;
    if (!email || !wachtwoord) return res.status(400).json({ message: 'E-mail en wachtwoord zijn verplicht' });
    const user = await User.findOne({ email: email.toLowerCase() }).select('+wachtwoord');
    if (!user || !(await user.vergelijkWachtwoord(wachtwoord))) return res.status(401).json({ message: 'Ongeldig e-mailadres of wachtwoord' });
    await AuditLog.create({ gebruiker: user._id, gebruikerNaam: user.naam, actie: 'ingelogd', model: 'User', documentId: user._id, documentNaam: user.naam });
    res.json({ user, token: maakToken(user._id) });
  } catch (error) { next(error); }
};

const getMe = async (req, res) => res.json({ user: req.user });

// Wachtwoord vergeten — stuurt een reset-token terug (in productie: stuur per e-mail)
const wachtwoordVergeten = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'E-mailadres is verplicht' });
    const user = await User.findOne({ email: email.toLowerCase() });
    // Zelfde melding of e-mail bestaat of niet (security)
    if (!user) return res.json({ message: 'Als dit e-mailadres bekend is, ontvang je een reset-link.' });

    const token = user.maakResetToken();
    await user.save({ validateBeforeSave: false });

    // In productie: stuur via Nodemailer. Voor nu: geef token terug aan directie-console.
    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/wachtwoord-resetten/${token}`;
    await stuurResetEmail({ naam: user.naam, email: user.email, resetUrl });

    res.json({ message: 'Als dit e-mailadres bekend is, ontvang je een reset-link.', _devResetUrl: process.env.NODE_ENV === 'development' ? resetUrl : undefined });
  } catch (error) { next(error); }
};

// Wachtwoord resetten met token
const wachtwoordResetten = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { wachtwoord } = req.body;
    if (!wachtwoord || wachtwoord.length < 10) return res.status(400).json({ message: 'Wachtwoord moet minimaal 10 tekens zijn' });

    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ resetToken: hash, resetTokenVerloopt: { $gt: Date.now() } }).select('+resetToken +resetTokenVerloopt');
    if (!user) return res.status(400).json({ message: 'Ongeldige of verlopen reset-link' });

    user.wachtwoord = wachtwoord;
    user.resetToken = undefined;
    user.resetTokenVerloopt = undefined;
    await user.save();

    res.json({ message: 'Wachtwoord succesvol gewijzigd. Je kunt nu inloggen.' });
  } catch (error) { next(error); }
};

module.exports = { register, login, getMe, wachtwoordVergeten, wachtwoordResetten };
