const Student = require('../models/Student');
const mongoose = require('mongoose');

// Hulpfunctie: controleer of een student binnen het filter valt van de gebruiker
const checkToegang = (studentFilter, studentId) => {
  if (!studentFilter || Object.keys(studentFilter).length === 0) return true;
  if (studentFilter._id) {
    const ids = studentFilter._id.$in || [studentFilter._id];
    return ids.some(id => id.toString() === studentId.toString());
  }
  return null; // locatie-check moet via DB
};

const getStudents = async (req, res, next) => {
  try {
    const filter = { ...req.studentFilter };
    if (req.query.search) filter.naam = { $regex: req.query.search, $options: 'i' };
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
    // Coordinator mag alleen leerlingen aanmaken voor hun eigen locatie
    if (req.user.rol === 'coordinator') {
      req.body.locatie = req.user.locatie;
    }
    res.status(201).json(await Student.create(req.body));
  } catch (e) { next(e); }
};

const updateStudent = async (req, res, next) => {
  try {
    // Coordinator mag locatie van een leerling niet wijzigen naar andere locatie
    if (req.user.rol === 'coordinator') {
      delete req.body.locatie;
    }
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, ...req.studentFilter },
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
    res.json(student);
  } catch (e) { next(e); }
};

const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findOneAndDelete({ _id: req.params.id, ...req.studentFilter });
    if (!student) return res.status(404).json({ message: 'Leerling niet gevonden of geen toegang' });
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
