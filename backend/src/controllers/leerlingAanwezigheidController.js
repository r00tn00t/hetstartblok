const LeerlingAanwezigheid = require('../models/LeerlingAanwezigheid');
const Student = require('../models/Student');

// GET /api/leerling-aanwezigheid?leerlingId=&datum=&locatie=
exports.getAanwezigheid = async (req, res, next) => {
  try {
    const { leerlingId, datum, locatie, limit = 50 } = req.query;
    const filter = {};

    if (leerlingId) filter.leerling = leerlingId;
    if (locatie) filter.locatie = locatie;
    if (datum) {
      const start = new Date(datum);
      const eind = new Date(datum);
      eind.setDate(eind.getDate() + 1);
      filter.sessiedatum = { $gte: start, $lt: eind };
    }

    const records = await LeerlingAanwezigheid.find(filter)
      .populate('leerling', 'naam geboortedatum locatie')
      .populate('gemarkeerdDoor', 'naam rol')
      .sort({ sessiedatum: -1 })
      .limit(Number(limit));

    res.json(records);
  } catch (err) { next(err); }
};

// GET /api/leerling-aanwezigheid/dashboard?locatie= — welke leerling is lang niet geweest
exports.getDashboard = async (req, res, next) => {
  try {
    const { locatie } = req.query;
    const filter = {};
    if (locatie) filter.locatie = locatie;
    else if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;

    // Haal per leerling de laatste aanwezige datum
    const pipeline = [
      { $match: filter },
      { $sort: { sessiedatum: -1 } },
      { $group: {
        _id: '$leerling',
        laastAanwezig: { $first: { $cond: ['$aanwezig', '$sessiedatum', null] } },
        totaalSessies: { $sum: 1 },
        totaalAanwezig: { $sum: { $cond: ['$aanwezig', 1, 0] } },
      }},
    ];

    const groepen = await LeerlingAanwezigheid.aggregate(pipeline);

    // Koppel leerlinggegevens
    const leerlingIds = groepen.map(g => g._id);
    const studenten = await Student.find({ _id: { $in: leerlingIds } }).select('naam geboortedatum locatie');
    const studentMap = Object.fromEntries(studenten.map(s => [s._id.toString(), s]));

    const resultaat = groepen
      .map(g => ({
        leerling: studentMap[g._id?.toString()],
        laastAanwezig: g.laastAanwezig,
        totaalSessies: g.totaalSessies,
        totaalAanwezig: g.totaalAanwezig,
        dagenGeleden: g.laastAanwezig
          ? Math.floor((Date.now() - new Date(g.laastAanwezig)) / 86400000)
          : null,
      }))
      .filter(r => r.leerling)
      .sort((a, b) => (b.dagenGeleden ?? 9999) - (a.dagenGeleden ?? 9999));

    res.json(resultaat);
  } catch (err) { next(err); }
};

// GET /api/leerling-aanwezigheid/sessies — recente sessies per locatie
exports.getSessies = async (req, res, next) => {
  try {
    const { locatie } = req.query;
    const filter = {};
    if (locatie) filter.locatie = locatie;
    else if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;

    const groepen = await LeerlingAanwezigheid.aggregate([
      { $match: filter },
      { $group: {
        _id: { datum: { $dateToString: { format: '%Y-%m-%d', date: '$sessiedatum' } }, locatie: '$locatie' },
        totaal: { $sum: 1 },
        aanwezig: { $sum: { $cond: ['$aanwezig', 1, 0] } },
      }},
      { $sort: { '_id.datum': -1 } },
      { $limit: 10 },
    ]);
    res.json(groepen);
  } catch (err) { next(err); }
};

// POST /api/leerling-aanwezigheid — markeer aanwezigheid
exports.registreer = async (req, res, next) => {
  try {
    const { leerlingId, sessiedatum, locatie, aanwezig, notitie } = req.body;

    const record = await LeerlingAanwezigheid.findOneAndUpdate(
      { leerling: leerlingId, sessiedatum: new Date(sessiedatum), locatie },
      { aanwezig, notitie, gemarkeerdDoor: req.user._id },
      { upsert: true, new: true, runValidators: true }
    ).populate('leerling', 'naam').populate('gemarkeerdDoor', 'naam');

    res.json(record);
  } catch (err) { next(err); }
};

// POST /api/leerling-aanwezigheid/bulk — markeer meerdere leerlingen tegelijk
exports.registreerBulk = async (req, res, next) => {
  try {
    const { sessiedatum, locatie, registraties } = req.body;
    // registraties: [{ leerlingId, aanwezig, notitie }]
    const ops = registraties.map(r => ({
      updateOne: {
        filter: { leerling: r.leerlingId, sessiedatum: new Date(sessiedatum), locatie },
        update: { aanwezig: r.aanwezig, notitie: r.notitie, gemarkeerdDoor: req.user._id },
        upsert: true,
      },
    }));
    await LeerlingAanwezigheid.bulkWrite(ops);
    res.json({ opgeslagen: ops.length });
  } catch (err) { next(err); }
};
