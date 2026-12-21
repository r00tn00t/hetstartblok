const mongoose = require('mongoose');

const aanwezigheidSchema = new mongoose.Schema(
  {
    sessiedatum: { type: Date, required: true },
    locatie: { type: String, required: true },
    gebruiker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    aanwezig: { type: Boolean, default: false },
    gemarkeerdDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notitie: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

// Één registratie per gebruiker per sessiedatum+locatie
aanwezigheidSchema.index({ sessiedatum: 1, locatie: 1, gebruiker: 1 }, { unique: true });

module.exports = mongoose.model('Aanwezigheid', aanwezigheidSchema);
