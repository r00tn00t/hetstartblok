const Rooster = require('../models/Rooster');

exports.getRooster = async (req, res, next) => {
  try {
    const { locatie, dag, actief } = req.query;
    const filter = {};
    if (req.user.rol === 'coordinator') filter.locatie = req.user.locatie;
    else if (locatie) filter.locatie = locatie;
    if (dag) filter.dag = dag;
    if (actief !== undefined) filter.actief = actief === 'true';
    const items = await Rooster.find(filter)
      .populate('vrijwilligers', 'naam rol')
      .sort({ dag: 1, vanTijd: 1 });
    res.json(items);
  } catch (err) { next(err); }
};

exports.getRoosterItem = async (req, res, next) => {
  try {
    const item = await Rooster.findById(req.params.id).populate('vrijwilligers', 'naam rol');
    if (!item) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(item);
  } catch (err) { next(err); }
};

exports.maakRoosterItem = async (req, res, next) => {
  try {
    const item = await Rooster.create(req.body);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

exports.updateRoosterItem = async (req, res, next) => {
  try {
    const item = await Rooster.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('vrijwilligers', 'naam rol');
    if (!item) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(item);
  } catch (err) { next(err); }
};

exports.verwijderRoosterItem = async (req, res, next) => {
  try {
    await Rooster.findByIdAndDelete(req.params.id);
    res.json({ message: 'Verwijderd' });
  } catch (err) { next(err); }
};
