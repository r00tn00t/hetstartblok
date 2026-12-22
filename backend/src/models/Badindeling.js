const mongoose = require('mongoose');
const { LOCATIES } = require('./User');

// Matches de Excel badindeling: sessie per avond/ochtend
// tijdsloten → banen → vrijwilliger + leerlingen
const leerlingStatusSchema = new mongoose.Schema({
  naam: { type: String, required: true, trim: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
  status: { type: String, enum: ['aanwezig', 'afwezig', 'verplaatst', 'nieuw'], default: 'aanwezig' },
  opmerking: { type: String, default: '' },
}, { _id: false });

const baanSchema = new mongoose.Schema({
  naam: { type: String, required: true, trim: true }, // "ondiep", "Baan 1", "Baan 2", ...
  type: { type: String, enum: ['ondiep', 'diep', 'overig'], default: 'ondiep' },
  vrijwilliger: { type: String, default: '' },        // naam of vrijwilliger/instructeur
  vrijwilligerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  leerlingen: [leerlingStatusSchema],
}, { _id: false });

const tijdslotSchema = new mongoose.Schema({
  tijdVan: { type: String, required: true }, // "19:05"
  tijdTot: { type: String, required: true }, // "19:35"
  banen: [baanSchema],
}, { _id: false });

const badindelingSchema = new mongoose.Schema({
  datum: { type: Date, required: true },
  locatie: { type: String, enum: LOCATIES, required: true },
  opmerkingen: { type: String, default: '' },
  afwezig: [{ type: String, trim: true }], // vrije tekst lijst (zoals Excel rechtsboven)
  tijdsloten: [tijdslotSchema],
  aangemaaktDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

badindelingSchema.index({ datum: -1, locatie: 1 });

module.exports = mongoose.model('Badindeling', badindelingSchema);
