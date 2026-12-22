const Idee = require('../models/Idee');

exports.getIdeen = async (req, res, next) => {
  try {
    const { status, zoek } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (zoek) filter.$or = [
      { titel: { $regex: zoek, $options: 'i' } },
      { beschrijving: { $regex: zoek, $options: 'i' } },
    ];
    const ideen = await Idee.find(filter)
      .populate('ingestuurdDoor', 'naam rol')
      .sort({ createdAt: -1 });
    res.json(ideen);
  } catch (err) { next(err); }
};

exports.maakIdee = async (req, res, next) => {
  try {
    const { titel, beschrijving } = req.body;
    const idee = await Idee.create({ titel, beschrijving, ingestuurdDoor: req.user._id });
    await idee.populate('ingestuurdDoor', 'naam rol');
    res.status(201).json(idee);
  } catch (err) { next(err); }
};

exports.stemOpIdee = async (req, res, next) => {
  try {
    const idee = await Idee.findById(req.params.id);
    if (!idee) return res.status(404).json({ message: 'Idee niet gevonden' });

    const heeftGestemd = idee.stemmen.includes(req.user._id);
    if (heeftGestemd) {
      idee.stemmen.pull(req.user._id);
    } else {
      idee.stemmen.push(req.user._id);
    }
    await idee.save();
    res.json({ stemmen: idee.stemmen.length, heeftGestemd: !heeftGestemd });
  } catch (err) { next(err); }
};

exports.updateIdee = async (req, res, next) => {
  try {
    const { status, reactie } = req.body;
    const idee = await Idee.findByIdAndUpdate(
      req.params.id,
      { status, reactie },
      { new: true, runValidators: true }
    ).populate('ingestuurdDoor', 'naam rol');
    if (!idee) return res.status(404).json({ message: 'Idee niet gevonden' });
    res.json(idee);
  } catch (err) { next(err); }
};

exports.verwijderIdee = async (req, res, next) => {
  try {
    const idee = await Idee.findById(req.params.id);
    if (!idee) return res.status(404).json({ message: 'Idee niet gevonden' });
    // alleen eigen idee of directie mag verwijderen
    if (idee.ingestuurdDoor.toString() !== req.user._id.toString() && req.user.rol !== 'directie') {
      return res.status(403).json({ message: 'Geen toegang' });
    }
    await idee.deleteOne();
    res.json({ message: 'Verwijderd' });
  } catch (err) { next(err); }
};
