const Badindeling = require('../models/Badindeling');
const AuditLog = require('../models/AuditLog');

const log = (req, actie, doc) =>
  AuditLog.create({ gebruiker: req.user._id, gebruikerNaam: req.user.naam, actie, model: 'Badindeling', documentId: doc._id, documentNaam: `${doc.locatie} ${new Date(doc.datum).toLocaleDateString('nl-NL')}` }).catch(() => {});

// Lijst — coördinator ziet alleen eigen locatie, directie alles
const getBadindelingen = async (req, res, next) => {
  try {
    const filter = req.user.rol === 'coordinator' ? { locatie: req.user.locatie } : {};
    const { locatie, van, tot } = req.query;
    if (locatie && req.user.rol !== 'coordinator') filter.locatie = locatie;
    if (van) filter.datum = { ...filter.datum, $gte: new Date(van) };
    if (tot) filter.datum = { ...filter.datum, $lte: new Date(tot) };
    const lijst = await Badindeling.find(filter).sort({ datum: -1 }).limit(50);
    res.json(lijst);
  } catch (e) { next(e); }
};

const getBadindeling = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;
    const bd = await Badindeling.findOne(filter);
    if (!bd) return res.status(404).json({ message: 'Badindeling niet gevonden' });
    res.json(bd);
  } catch (e) { next(e); }
};

const maakBadindeling = async (req, res, next) => {
  try {
    const body = { ...req.body, aangemaaktDoor: req.user._id };
    if (req.user.rol === 'coordinator') body.locatie = req.user.locatie;
    const bd = await Badindeling.create(body);
    await log(req, 'aangemaakt', bd);
    res.status(201).json(bd);
  } catch (e) { next(e); }
};

const updateBadindeling = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;
    const body = { ...req.body };
    if (req.user.rol === 'coordinator') delete body.locatie;
    const bd = await Badindeling.findOneAndUpdate(filter, body, { new: true, runValidators: true });
    if (!bd) return res.status(404).json({ message: 'Badindeling niet gevonden' });
    await log(req, 'bijgewerkt', bd);
    res.json(bd);
  } catch (e) { next(e); }
};

const verwijderBadindeling = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;
    const bd = await Badindeling.findOneAndDelete(filter);
    if (!bd) return res.status(404).json({ message: 'Badindeling niet gevonden' });
    await log(req, 'verwijderd', bd);
    res.json({ message: 'Badindeling verwijderd' });
  } catch (e) { next(e); }
};

module.exports = { getBadindelingen, getBadindeling, maakBadindeling, updateBadindeling, verwijderBadindeling };
