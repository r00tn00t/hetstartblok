const snelstart = require('../services/snelstartService');
const AuditLog = require('../models/AuditLog');
const Student = require('../models/Student');

// GET /api/snelstart/status
exports.getStatus = async (req, res) => {
  const geconfigureerd = !!(process.env.SNELSTART_CLIENT_ID && process.env.SNELSTART_CLIENT_SECRET);
  res.json({ geconfigureerd, bericht: geconfigureerd ? 'SnelStart koppeling actief' : 'Voeg SNELSTART_CLIENT_ID en SNELSTART_CLIENT_SECRET toe aan .env' });
};

// GET /api/snelstart/relaties
exports.getRelaties = async (req, res) => {
  try {
    const relaties = await snelstart.haalRelaties(req.query.zoek);
    res.json(relaties);
  } catch (err) {
    res.status(502).json({ bericht: err.message });
  }
};

// POST /api/snelstart/relaties - maak relatie aan vanuit student
exports.maakRelatie = async (req, res) => {
  try {
    const { studentId } = req.body;
    let naam, email;
    if (studentId) {
      const student = await Student.findById(studentId);
      if (!student) return res.status(404).json({ bericht: 'Leerling niet gevonden' });
      naam = student.naam;
      email = student.ouderEmail;
    } else {
      ({ naam, email } = req.body);
    }
    const relatie = await snelstart.maakRelatie({ naam, email, ...req.body });
    await AuditLog.create({ gebruiker: req.gebruiker.id, gebruikerNaam: req.gebruiker.naam, actie: 'aangemaakt', model: 'SnelStartRelatie', documentNaam: naam, details: `SnelStart relatie id: ${relatie.id}` });
    res.status(201).json(relatie);
  } catch (err) {
    res.status(502).json({ bericht: err.message });
  }
};

// GET /api/snelstart/grootboekrekeningen
exports.getGrootboekrekeningen = async (req, res) => {
  try {
    const rekeningen = await snelstart.haalGrootboekrekeningen();
    res.json(rekeningen);
  } catch (err) {
    res.status(502).json({ bericht: err.message });
  }
};

// POST /api/snelstart/facturen - maak factuur voor zwemlessen
exports.maakFactuur = async (req, res) => {
  try {
    const { relatieid, omschrijving, bedragInclBtw, btwPercentage, grootboekRekeningId } = req.body;
    if (!relatieid || !bedragInclBtw || !grootboekRekeningId) {
      return res.status(400).json({ bericht: 'relatieid, bedragInclBtw en grootboekRekeningId zijn verplicht' });
    }
    const factuur = await snelstart.maakFactuur({ relatieid, omschrijving: omschrijving || 'Zwemlessen Het Startblok', bedragInclBtw, btwPercentage, grootboekRekeningId });
    await AuditLog.create({ gebruiker: req.gebruiker.id, gebruikerNaam: req.gebruiker.naam, actie: 'aangemaakt', model: 'SnelStartFactuur', documentNaam: omschrijving || 'Factuur', details: `Bedrag: €${bedragInclBtw}` });
    res.status(201).json(factuur);
  } catch (err) {
    res.status(502).json({ bericht: err.message });
  }
};
