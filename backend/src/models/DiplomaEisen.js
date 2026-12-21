const mongoose = require('mongoose');

const DIPLOMA_NAMEN = [
  'Zwemsurvival A', 'Zwemsurvival B', 'Zwemsurvival C', 'Overig',
];

const onderdeelSchema = new mongoose.Schema(
  {
    tekst: { type: String, required: true, trim: true, maxlength: 300 },
    categorie: { type: String, trim: true, default: '' }, // bijv. 'springen', 'drijven', 'survival'
    verplicht: { type: Boolean, default: true },
  },
  { _id: true }
);

const diplomaEisenSchema = new mongoose.Schema(
  {
    diplomaNaam: { type: String, required: true, trim: true },
    lijn: { type: String, enum: DIPLOMA_NAMEN, required: true },
    omschrijving: { type: String, trim: true, default: '' },
    // welke activiteiten/groepjes dit diploma gebruiken
    activiteiten: [{ type: String, trim: true }],
    onderdelen: [onderdeelSchema],
    aangemaaktDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actief: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DiplomaEisen', diplomaEisenSchema);
module.exports.DIPLOMA_NAMEN = DIPLOMA_NAMEN;
