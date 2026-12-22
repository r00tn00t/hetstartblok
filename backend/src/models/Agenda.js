const mongoose = require('mongoose');

const agendaSchema = new mongoose.Schema(
  {
    titel: { type: String, required: true, trim: true, maxlength: 120 },
    datum: { type: Date, required: true },
    eindDatum: { type: Date }, // multi-day events
    vanTijd: { type: String }, // "09:00"
    totTijd: { type: String }, // "10:00"
    locatie: { type: String, trim: true },
    beschrijving: { type: String, trim: true, maxlength: 2000 },
    type: {
      type: String,
      enum: ['les', 'activiteit', 'vergadering', 'training', 'vrij', 'overig'],
      default: 'overig',
    },
    zichtbaarVoor: {
      type: String,
      enum: ['iedereen', 'vrijwilliger', 'coordinator', 'directie'],
      default: 'iedereen',
    },
    aangemaaktDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

agendaSchema.index({ datum: 1 });

module.exports = mongoose.model('Agenda', agendaSchema);
