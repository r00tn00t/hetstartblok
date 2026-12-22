const mongoose = require('mongoose');

const leerlingAanwezigheidSchema = new mongoose.Schema(
  {
    leerling: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    sessiedatum: { type: Date, required: true },
    locatie: { type: String, required: true },
    aanwezig: { type: Boolean, default: false },
    gemarkeerdDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notitie: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

leerlingAanwezigheidSchema.index({ leerling: 1, sessiedatum: 1, locatie: 1 }, { unique: true });
leerlingAanwezigheidSchema.index({ locatie: 1, sessiedatum: -1 });

module.exports = mongoose.model('LeerlingAanwezigheid', leerlingAanwezigheidSchema);
