const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Niet geautoriseerd, geen token' });
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Gebruiker niet gevonden' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Token ongeldig' });
  }
};

const authorize = (...rollen) => (req, res, next) => {
  if (!rollen.includes(req.user?.rol)) {
    return res.status(403).json({ message: 'Geen toestemming voor deze actie' });
  }
  next();
};

module.exports = { protect, authorize };
