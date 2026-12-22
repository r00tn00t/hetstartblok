const Aanwezigheid = require('../models/Aanwezigheid');
const User = require('../models/User');
const { logAudit } = require('./auditController');

// GET /api/aanwezigheid?datum=YYYY-MM-DD&locatie=...
exports.getAanwezigheid = async (req, res, next) => {
  try {
    const { datum, locatie } = req.query;
    const filter = {};

    if (req.user.rol === 'vrijwilliger') {
      filter.gebruiker = req.user._id;
    } else if (req.user.rol === 'coordinator') {
      filter.locatie = req.user.locatie;
    }
    // directie ziet alles

    if (datum) {
      const start = new Date(datum);
      const eind = new Date(datum);
      eind.setDate(eind.getDate() + 1);
      filter.sessiedatum = { $gte: start, $lt: eind };
    }
    if (locatie && req.user.rol === 'directie') filter.locatie = locatie;

    const records = await Aanwezigheid.find(filter)
      .populate('gebruiker', 'naam email rol locatie')
      .populate('gemarkeerdDoor', 'naam rol')
      .sort({ sessiedatum: -1, 'gebruiker.naam': 1 });

    res.json(records);
  } catch (err) { next(err); }
};

// GET /api/aanwezigheid/sessies — unieke data met aantallen
exports.getSessies = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.rol === 'vrijwilliger') filter.gebruiker = req.user._id;
    else if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;

    const groepen = await Aanwezigheid.aggregate([
      { $match: filter },
      { $group: {
        _id: { datum: { $dateToString: { format: '%Y-%m-%d', date: '$sessiedatum' } }, locatie: '$locatie' },
        totaal: { $sum: 1 },
        aanwezig: { $sum: { $cond: ['$aanwezig', 1, 0] } },
      }},
      { $sort: { '_id.datum': -1 } },
      { $limit: 50 },
    ]);

    res.json(groepen);
  } catch (err) { next(err); }
};

// POST /api/aanwezigheid — registreer/update aanwezigheid
exports.registreerAanwezigheid = async (req, res, next) => {
  try {
    const { sessiedatum, locatie, gebruikerId, aanwezig, notitie } = req.body;

    // vrijwilliger mag alleen zichzelf registreren
    const doelGebruikerId = req.user.rol === 'vrijwilliger'
      ? req.user._id.toString()
      : (gebruikerId || req.user._id.toString());

    // coordinator mag alleen vrijwilligers op eigen locatie of zichzelf
    if (req.user.rol === 'coordinator' && doelGebruikerId !== req.user._id.toString()) {
      const doelUser = await User.findById(doelGebruikerId);
      if (!doelUser || doelUser.locatie !== req.user.locatie) {
        return res.status(403).json({ message: 'Geen toegang tot deze vrijwilliger' });
      }
      if (!['vrijwilliger', 'coordinator'].includes(doelUser.rol)) {
        return res.status(400).json({ message: 'Alleen vrijwilligers en coördinatoren' });
      }
    }

    const record = await Aanwezigheid.findOneAndUpdate(
      { sessiedatum: new Date(sessiedatum), locatie, gebruiker: doelGebruikerId },
      { aanwezig, notitie, gemarkeerdDoor: req.user._id },
      { upsert: true, new: true, runValidators: true }
    ).populate('gebruiker', 'naam').populate('gemarkeerdDoor', 'naam');

    await logAudit(req, { model: 'Aanwezigheid', actie: 'bijgewerkt', documentId: record._id, documentNaam: `${record.gebruiker?.naam} ${sessiedatum}` });

    res.json(record);
  } catch (err) { next(err); }
};

// GET /api/aanwezigheid/vrijwilligers/:locatie — alle vrijwilligers + coordinatoren op locatie
exports.getVrijwilligersLocatie = async (req, res, next) => {
  try {
    const { locatie } = req.params;

    if (req.user.rol === 'coordinator' && req.user.locatie !== locatie) {
      return res.status(403).json({ message: 'Geen toegang tot deze locatie' });
    }

    const gebruikers = await User.find({
      locatie,
      rol: { $in: ['vrijwilliger', 'coordinator'] },
    }).select('naam email rol locatie');

    res.json(gebruikers);
  } catch (err) { next(err); }
};
