const KennisArtikel = require('../models/KennisArtikel');

exports.getArtikelen = async (req, res, next) => {
  try {
    const { categorie, zoek, gepubliceerd = 'true' } = req.query;
    const filter = { gepubliceerd: gepubliceerd === 'true' };
    if (categorie) filter.categorie = categorie;
    if (zoek) filter.$or = [
      { titel: { $regex: zoek, $options: 'i' } },
      { inhoud: { $regex: zoek, $options: 'i' } },
      { tags: { $regex: zoek, $options: 'i' } },
    ];
    const artikelen = await KennisArtikel.find(filter)
      .populate('aangemaaktDoor', 'naam')
      .sort({ categorie: 1, updatedAt: -1 });
    res.json(artikelen);
  } catch (err) { next(err); }
};

exports.getArtikel = async (req, res, next) => {
  try {
    const artikel = await KennisArtikel.findById(req.params.id).populate('aangemaaktDoor', 'naam');
    if (!artikel) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(artikel);
  } catch (err) { next(err); }
};

exports.maakArtikel = async (req, res, next) => {
  try {
    const artikel = await KennisArtikel.create({ ...req.body, aangemaaktDoor: req.user._id });
    res.status(201).json(artikel);
  } catch (err) { next(err); }
};

exports.updateArtikel = async (req, res, next) => {
  try {
    const artikel = await KennisArtikel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!artikel) return res.status(404).json({ message: 'Niet gevonden' });
    res.json(artikel);
  } catch (err) { next(err); }
};

exports.verwijderArtikel = async (req, res, next) => {
  try {
    await KennisArtikel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Verwijderd' });
  } catch (err) { next(err); }
};
