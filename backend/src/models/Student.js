const mongoose = require('mongoose');
const { LOCATIES } = require('./User');

const ACTIVITEITEN = [
  'zwemles',
  'ouder-kind',
  'zeemeermin',
  'aquafit',
  'trimzwemmen',
  'recreatief',
  'conditie-techniek',
  'banenzwemmen',
];

const zwemkaartOnderdeelSchema = new mongoose.Schema(
  {
    onderdeel: { type: String, required: true, trim: true },
    status: { type: String, enum: ['behaald', 'niet behaald'], default: 'niet behaald' },
    opmerking: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const studentSchema = new mongoose.Schema(
  {
    naam: { type: String, required: true, trim: true },
    geboortedatum: { type: Date, required: true },
    locatie: { type: String, enum: [...LOCATIES, ''], default: '' },
    activiteit: { type: String, enum: [...ACTIVITEITEN, ''], default: '' },
    beperking: { type: String, trim: true, default: '' },
    heeftToevallen: { type: Boolean, default: false },
    toevallenToelichting: { type: String, trim: true, default: '' },
    heeftAllergieën: { type: Boolean, default: false },
    allergieënToelichting: { type: String, trim: true, default: '' },
    gebruiktMedicijnen: { type: Boolean, default: false },
    medicijnenToelichting: { type: String, trim: true, default: '' },
    medischeAandachtspunten: { type: String, trim: true, default: '' },
    watWerktInWater: { type: String, trim: true, default: '' },
    watWerktNietInWater: { type: String, trim: true, default: '' },
    niveau: { type: String, trim: true, default: '' },
    contactpersoon: {
      naam: { type: String, trim: true, default: '' },
      relatie: { type: String, trim: true, default: '' },
      telefoon: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
    },
    zwemkaart: { type: [zwemkaartOnderdeelSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
module.exports.ACTIVITEITEN = ACTIVITEITEN;
