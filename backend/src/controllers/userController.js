const User = require('../models/User');

// Alle gebruikers ophalen (directie)
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ naam: 1 });
    res.json(users);
  } catch (e) { next(e); }
};

// Gebruiker ophalen
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Gebruiker niet gevonden' });
    res.json(user);
  } catch (e) { next(e); }
};

// Rol, locatie, toegewezen leerlingen of gekoppeld kind bijwerken (directie)
const updateUser = async (req, res, next) => {
  try {
    // Directie mag zichzelf niet de-promoten
    if (req.params.id === req.user._id.toString() && req.body.rol && req.body.rol !== 'directie') {
      return res.status(400).json({ message: 'Je kunt je eigen directierol niet verwijderen' });
    }
    const toegestaan = ['rol', 'locatie', 'toegewezenLeerlingen', 'kind', 'naam'];
    const update = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => toegestaan.includes(k))
    );
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: 'Gebruiker niet gevonden' });
    res.json(user);
  } catch (e) { next(e); }
};

// Gebruiker verwijderen (directie)
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Je kunt je eigen account niet verwijderen' });
    }
    if (!await User.findByIdAndDelete(req.params.id)) {
      return res.status(404).json({ message: 'Gebruiker niet gevonden' });
    }
    res.json({ message: 'Gebruiker verwijderd' });
  } catch (e) { next(e); }
};

// Vrijwilliger goedkeuren (directie/coordinator)
const goedkeurenUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Gebruiker niet gevonden' });
    if (user.status !== 'wacht_op_goedkeuring') return res.status(400).json({ message: 'Gebruiker is al actief' });
    user.status = 'actief';
    await user.save({ validateBeforeSave: false });
    res.json(user);
  } catch (e) { next(e); }
};

module.exports = { getUsers, getUser, updateUser, deleteUser, goedkeurenUser };
