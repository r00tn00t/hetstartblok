const Agenda = require('../models/Agenda');

const rolNiveau = { ouder: 0, vrijwilliger: 1, coordinator: 2, directie: 3 };

exports.getAgenda = async (req, res, next) => {
  try {
    const { van, tot, locatie } = req.query;
    const filter = {};

    // Filter op zichtbaarheid op basis van rol
    const niveauGebruiker = rolNiveau[req.user.rol] ?? 0;
    filter.$or = [
      { zichtbaarVoor: 'iedereen' },
      ...(niveauGebruiker >= 1 ? [{ zichtbaarVoor: 'vrijwilliger' }] : []),
      ...(niveauGebruiker >= 2 ? [{ zichtbaarVoor: 'coordinator' }] : []),
      ...(niveauGebruiker >= 3 ? [{ zichtbaarVoor: 'directie' }] : []),
    ];

    if (van) filter.datum = { ...filter.datum, $gte: new Date(van) };
    if (tot) filter.datum = { ...filter.datum, $lte: new Date(tot) };
    if (locatie) filter.$and = [{ $or: [{ locatie }, { locatie: null }, { locatie: '' }] }];

    const items = await Agenda.find(filter)
      .populate('aangemaaktDoor', 'naam rol')
      .sort({ datum: 1, vanTijd: 1 });
    res.json(items);
  } catch (err) { next(err); }
};

exports.maakAgendaItem = async (req, res, next) => {
  try {
    const item = await Agenda.create({ ...req.body, aangemaaktDoor: req.user._id });
    await item.populate('aangemaaktDoor', 'naam rol');
    res.status(201).json(item);
  } catch (err) { next(err); }
};

exports.updateAgendaItem = async (req, res, next) => {
  try {
    const item = await Agenda.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('aangemaaktDoor', 'naam rol');
    if (!item) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(item);
  } catch (err) { next(err); }
};

exports.verwijderAgendaItem = async (req, res, next) => {
  try {
    await Agenda.findByIdAndDelete(req.params.id);
    res.json({ message: 'Verwijderd' });
  } catch (err) { next(err); }
};
