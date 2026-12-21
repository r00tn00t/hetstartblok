const mongoose = require('mongoose');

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
    beperking: { type: String, trim: true, default: '' },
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
