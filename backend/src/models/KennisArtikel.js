const mongoose = require('mongoose');

const CATEGORIEEN = [
  'Envoz aanpak', 'Down-syndroom', 'Autisme / ASS', 'ADHD',
  'Motorische beperking', 'Visuele beperking', 'Auditieve beperking',
  'Verstandelijke beperking', 'Overig',
];

const kennisArtikelSchema = new mongoose.Schema(
  {
    titel: { type: String, required: true, trim: true, maxlength: 120 },
    categorie: { type: String, enum: CATEGORIEEN, required: true },
    inhoud: { type: String, required: true, trim: true, maxlength: 10000 },
    tags: [{ type: String, trim: true }],
    aangemaaktDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    gepubliceerd: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('KennisArtikel', kennisArtikelSchema);
module.exports.CATEGORIEEN = CATEGORIEEN;
