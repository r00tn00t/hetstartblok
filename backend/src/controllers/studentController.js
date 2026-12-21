const Student = require('../models/Student');

const getStudents = async (req, res, next) => {
  try {
    const filter = req.query.search ? { naam: { $regex: req.query.search, $options: 'i' } } : {};
    res.json(await Student.find(filter).sort({ naam: 1 }));
  } catch (e) { next(e); }
};

const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden' });
    res.json(student);
  } catch (e) { next(e); }
};

const createStudent = async (req, res, next) => {
  try { res.status(201).json(await Student.create(req.body)); }
  catch (e) { next(e); }
};

const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden' });
    res.json(student);
  } catch (e) { next(e); }
};

const deleteStudent = async (req, res, next) => {
  try {
    if (!await Student.findByIdAndDelete(req.params.id)) return res.status(404).json({ message: 'Leerling niet gevonden' });
    res.json({ message: 'Leerling verwijderd' });
  } catch (e) { next(e); }
};

const addZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden' });
    if (!req.body.onderdeel) return res.status(400).json({ message: 'Onderdeel is verplicht' });
    student.zwemkaart.push(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (e) { next(e); }
};

const updateZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden' });
    const item = student.zwemkaart.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Onderdeel niet gevonden' });
    Object.assign(item, req.body);
    await student.save();
    res.json(student);
  } catch (e) { next(e); }
};

const deleteZwemkaartItem = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden' });
    const item = student.zwemkaart.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Onderdeel niet gevonden' });
    item.deleteOne();
    await student.save();
    res.json(student);
  } catch (e) { next(e); }
};

module.exports = { getStudents, getStudent, createStudent, updateStudent, deleteStudent, addZwemkaartItem, updateZwemkaartItem, deleteZwemkaartItem };
