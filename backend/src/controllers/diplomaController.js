const DiplomaEisen = require('../models/DiplomaEisen');
const DiplomaVoortgang = require('../models/DiplomaVoortgang');
const Student = require('../models/Student');

const checkStudentToegang = async (req, res) => {
  const student = await Student.findOne({ _id: req.params.studentId, ...req.studentFilter });
  if (!student) { res.status(403).json({ message: 'Geen toegang tot deze leerling' }); return false; }
  return true;
};

// ── DiplomaEisen (beheer) ──────────────────────────────────────────────────

exports.getEisenLijst = async (req, res) => {
  try {
    const filter = { actief: true };
    if (req.query.activiteit) filter.activiteiten = req.query.activiteit;
    const eisen = await DiplomaEisen.find(filter)
      .populate('aangemaaktDoor', 'naam')
      .sort('lijn');
    res.json(eisen);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getEisen = async (req, res) => {
  try {
    const eisen = await DiplomaEisen.findById(req.params.id)
      .populate('aangemaaktDoor', 'naam');
    if (!eisen) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(eisen);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.maakEisen = async (req, res) => {
  try {
    const eisen = await DiplomaEisen.create({ ...req.body, aangemaaktDoor: req.user._id });
    res.status(201).json(eisen);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.updateEisen = async (req, res) => {
  try {
    const eisen = await DiplomaEisen.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!eisen) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(eisen);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

exports.verwijderEisen = async (req, res) => {
  try {
    await DiplomaEisen.findByIdAndDelete(req.params.id);
    res.json({ message: 'Verwijderd' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// ── DiplomaVoortgang (per leerling) ───────────────────────────────────────

// Haal alle voortgangen op voor een leerling
exports.getVoortgang = async (req, res) => {
  try {
    if (!await checkStudentToegang(req, res)) return;
    const voortgang = await DiplomaVoortgang.find({ student: req.params.studentId })
      .populate('diplomaEisen', 'diplomaNaam lijn omschrijving onderdelen')
      .sort('-createdAt');
    res.json(voortgang);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Start voortgang op een diploma voor een leerling (maakt de checklist aan)
exports.startVoortgang = async (req, res) => {
  try {
    if (!await checkStudentToegang(req, res)) return;
    const { diplomaEisenId } = req.body;
    const eisen = await DiplomaEisen.findById(diplomaEisenId);
    if (!eisen) return res.status(404).json({ message: 'DiplomaEisen niet gevonden' });

    // Bouw onderdelen-snapshot
    const onderdelen = eisen.onderdelen.map(o => ({
      onderdeelId: o._id,
      tekst: o.tekst,
      behaald: false,
    }));

    const voortgang = await DiplomaVoortgang.findOneAndUpdate(
      { student: req.params.studentId, diplomaEisen: diplomaEisenId },
      { $setOnInsert: { student: req.params.studentId, diplomaEisen: diplomaEisenId, onderdelen, diplomaBehaald: false } },
      { upsert: true, new: true }
    ).populate('diplomaEisen', 'diplomaNaam lijn omschrijving onderdelen');

    res.status(201).json(voortgang);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// Vink een onderdeel af (of verwijder vinkje)
exports.updateOnderdeel = async (req, res) => {
  try {
    if (!await checkStudentToegang(req, res)) return;
    const { behaald, opmerking } = req.body;
    const voortgang = await DiplomaVoortgang.findOne({ student: req.params.studentId, _id: req.params.voortgangId });
    if (!voortgang) return res.status(404).json({ message: 'Voortgang niet gevonden' });

    const onderdeel = voortgang.onderdelen.id(req.params.onderdeelId);
    if (!onderdeel) return res.status(404).json({ message: 'Onderdeel niet gevonden' });

    onderdeel.behaald = behaald;
    onderdeel.opmerking = opmerking ?? onderdeel.opmerking;
    if (behaald) {
      onderdeel.behaaldOp = new Date();
      onderdeel.behaaldDoor = req.user._id;
    } else {
      onderdeel.behaaldOp = undefined;
      onderdeel.behaaldDoor = undefined;
    }

    // Auto: diploma behaald als alle verplichte onderdelen afgevinkt?
    const eisen = await DiplomaEisen.findById(voortgang.diplomaEisen);
    if (eisen) {
      const verplicht = eisen.onderdelen.filter(o => o.verplicht).map(o => String(o._id));
      const alleBehaald = verplicht.every(eid =>
        voortgang.onderdelen.find(o => String(o.onderdeelId) === eid)?.behaald
      );
      voortgang.diplomaBehaald = alleBehaald;
      if (alleBehaald && !voortgang.diplomaBehaaldOp) voortgang.diplomaBehaaldOp = new Date();
      if (!alleBehaald) voortgang.diplomaBehaaldOp = undefined;
    }

    await voortgang.save();
    await voortgang.populate('diplomaEisen', 'diplomaNaam lijn omschrijving onderdelen');
    res.json(voortgang);
  } catch (err) { res.status(400).json({ message: err.message }); }
};

// Verwijder voortgang
exports.verwijderVoortgang = async (req, res) => {
  try {
    if (!await checkStudentToegang(req, res)) return;
    await DiplomaVoortgang.findOneAndDelete({ student: req.params.studentId, _id: req.params.voortgangId });
    res.json({ message: 'Verwijderd' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
