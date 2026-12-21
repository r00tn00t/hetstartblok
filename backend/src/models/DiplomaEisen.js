const mongoose = require('mongoose');

// ENVOZ diplomalijnen
const DIPLOMA_NAMEN = [
  'Zwemstarter 1', 'Zwemstarter 2', 'Zwemstarter 3',
  'Zwemprestatie 1', 'Zwemprestatie 2', 'Zwemprestatie 3',
  'ABC-Survival A', 'ABC-Survival B', 'ABC-Survival C',
  'Zwemvaardig 1', 'Zwemvaardig 2', 'Zwemvaardig 3',
  'Zwemsurvival 1', 'Zwemsurvival 2', 'Zwemsurvival 3',
  'Overig',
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
