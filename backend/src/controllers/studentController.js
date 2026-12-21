const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');

const log = (req, actie, student, details) =>
  AuditLog.create({ gebruiker: req.user._id, gebruikerNaam: req.user.naam, actie, model: 'Student', documentId: student._id, documentNaam: student.naam, details }).catch(() => {});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getStudents = async (req, res, next) => {
  try {
    const filter = { ...req.studentFilter };
    if (req.query.search) filter.naam = { $regex: escapeRegex(req.query.search), $options: 'i' };
    if (req.query.locatie) filter.locatie = req.query.locatie;
    if (req.query.activiteit) filter.activiteit = req.query.activiteit;
    res.json(await Student.find(filter).sort({ naam: 1 }));
  } catch (e) { next(e); }
};

const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    res.json(student);
  } catch (e) { next(e); }
};

const createStudent = async (req, res, next) => {
  try {
    if (req.user.rol === 'coordinator') req.body.locatie = req.user.locatie;
    const student = await Student.create(req.body);
    await log(req, 'aangemaakt', student);
    res.status(201).json(student);
  } catch (e) { next(e); }
};

const updateStudent = async (req, res, next) => {
  try {
    if (req.user.rol === 'coordinator') delete req.body.locatie;
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, ...req.studentFilter },
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    await log(req, 'bijgewerkt', student);
    res.json(student);
  } catch (e) { next(e); }
};

const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findOneAndDelete({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    await log(req, 'verwijderd', student, { naam: student.naam });
    res.json({ message: 'Leerling verwijderd' });
  } catch (e) { next(e); }
};

const addZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    if (!req.body.onderdeel?.trim()) return res.status(400).json({ message: 'Onderdeel is verplicht' });
    student.zwemkaart.push(req.body);
    await student.save();
    await log(req, 'bijgewerkt', student, { onderdeel: req.body.onderdeel, actie: 'zwemkaart-toegevoegd' });
    res.status(201).json(student);
  } catch (e) { next(e); }
};

const updateZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    const item = student.zwemkaart.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Onderdeel niet gevonden' });
    Object.assign(item, req.body);
    await student.save();
    res.json(student);
  } catch (e) { next(e); }
};

const deleteZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findOne({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    const item = student.zwemkaart.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Onderdeel niet gevonden' });
    item.deleteOne();
    await student.save();
    res.json(student);
  } catch (e) { next(e); }
};

module.exports = {
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
  addZwemkaartItem, updateZwemkaartItem, deleteZwemkaartItem,
};
