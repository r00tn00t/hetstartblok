const jwt = require('jsonwebtoken');
const User = require('../models/User');

const maakToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const register = async (req, res, next) => {
  try {
    const { naam, email, wachtwoord, rol } = req.body;
    if (!naam || !email || !wachtwoord) return res.status(400).json({ message: 'Naam, e-mail en wachtwoord zijn verplicht' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'E-mailadres al in gebruik' });
    const toegestaneRollen = ['vrijwilliger', 'hoofdtrainer', 'coordinator'];
    const user = await User.create({ naam, email, wachtwoord, rol: toegestaneRollen.includes(rol) ? rol : 'vrijwilliger' });
    res.status(201).json({ user, token: maakToken(user._id) });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  try {
    const { email, wachtwoord } = req.body;
    if (!email || !wachtwoord) return res.status(400).json({ message: 'E-mail en wachtwoord zijn verplicht' });
    const user = await User.findOne({ email: email.toLowerCase() }).select('+wachtwoord');
    if (!user || !(await user.vergelijkWachtwoord(wachtwoord))) return res.status(401).json({ message: 'Ongeldig e-mailadres of wachtwoord' });
    res.json({ user, token: maakToken(user._id) });
  } catch (error) { next(error); }
};

const getMe = async (req, res) => res.json({ user: req.user });

module.exports = { register, login, getMe };
