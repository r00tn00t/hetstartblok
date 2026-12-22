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

// Sta alleen bepaalde rollen door
const authorize = (...rollen) => (req, res, next) => {
  if (!rollen.includes(req.user?.rol)) {
    return res.status(403).json({ message: 'Geen toestemming voor deze actie' });
  }
  next();
};

// Voegt req.studentFilter toe op basis van rol — gebruik vóór elke leerling-query
const scopeStudents = (req, res, next) => {
  const { rol, kind, toegewezenLeerlingen, locatie } = req.user;
  switch (rol) {
    case 'ouder':
      if (!kind) return res.status(403).json({ message: 'Geen leerling gekoppeld aan dit account' });
      req.studentFilter = { _id: kind };
      break;
    case 'vrijwilliger':
      req.studentFilter = { _id: { $in: toegewezenLeerlingen || [] } };
      break;
    case 'coordinator':
      if (!locatie) return res.status(403).json({ message: 'Geen locatie ingesteld voor dit account' });
      req.studentFilter = { locatie };
      break;
    case 'directie':
      req.studentFilter = {};
      break;
    default:
      return res.status(403).json({ message: 'Onbekende rol' });
  }
  next();
};

module.exports = { protect, authorize, scopeStudents };
