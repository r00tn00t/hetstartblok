const Bericht = require('../models/Bericht');

exports.getInbox = async (req, res, next) => {
  try {
    const filter = {
      $or: [
        { aan: req.user._id },
        // broadcast naar locatie of platform
        { aan: null, locatie: req.user.locatie },
        { aan: null, locatie: null },
      ],
    };
    const berichten = await Bericht.find(filter)
      .populate('van', 'naam rol')
      .populate('aan', 'naam')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(berichten);
  } catch (err) { next(err); }
};

exports.getVerzonden = async (req, res, next) => {
  try {
    const berichten = await Bericht.find({ van: req.user._id })
      .populate('van', 'naam rol')
      .populate('aan', 'naam')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(berichten);
  } catch (err) { next(err); }
};

exports.stuurBericht = async (req, res, next) => {
  try {
    const { onderwerp, inhoud, aan, locatie } = req.body;
    const bericht = await Bericht.create({ onderwerp, inhoud, van: req.user._id, aan: aan || null, locatie: locatie || null });
    await bericht.populate('van', 'naam rol');
    res.status(201).json(bericht);
  } catch (err) { next(err); }
};

exports.markeerGelezen = async (req, res, next) => {
  try {
    const bericht = await Bericht.findById(req.params.id);
    if (!bericht) return res.status(404).json({ message: 'Niet gevonden' });
    if (!bericht.gelezen.includes(req.user._id)) {
      bericht.gelezen.push(req.user._id);
      await bericht.save();
    }
    res.json({ gelezen: true });
  } catch (err) { next(err); }
};

exports.verwijderBericht = async (req, res, next) => {
  try {
    const bericht = await Bericht.findById(req.params.id);
    if (!bericht) return res.status(404).json({ message: 'Niet gevonden' });
    if (bericht.van.toString() !== req.user._id.toString() && req.user.rol !== 'directie') {
      return res.status(403).json({ message: 'Geen toegang' });
    }
    await bericht.deleteOne();
    res.json({ message: 'Verwijderd' });
  } catch (err) { next(err); }
};
