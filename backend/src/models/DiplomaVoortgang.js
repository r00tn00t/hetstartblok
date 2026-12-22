const mongoose = require('mongoose');

// Voortgang van een specifieke leerling op een diploma
const onderdeelVoortgangSchema = new mongoose.Schema(
  {
    onderdeelId: { type: mongoose.Schema.Types.ObjectId, required: true },
    tekst: { type: String, required: true }, // snapshot zodat het leesbaar blijft als eis verandert
    behaald: { type: Boolean, default: false },
    behaaldOp: { type: Date },
    behaaldDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    opmerking: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const diplomaVoortgangSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    diplomaEisen: { type: mongoose.Schema.Types.ObjectId, ref: 'DiplomaEisen', required: true },
    onderdelen: [onderdeelVoortgangSchema],
    diplomaBehaald: { type: Boolean, default: false },
    diplomaBehaaldOp: { type: Date },
  },
  { timestamps: true }
);

// Één actieve voortgang per student per diploma
diplomaVoortgangSchema.index({ student: 1, diplomaEisen: 1 }, { unique: true });

module.exports = mongoose.model('DiplomaVoortgang', diplomaVoortgangSchema);
