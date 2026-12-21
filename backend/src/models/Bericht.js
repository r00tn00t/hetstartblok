const mongoose = require('mongoose');

const berichtSchema = new mongoose.Schema(
  {
    onderwerp: { type: String, required: true, trim: true, maxlength: 120 },
    inhoud: { type: String, required: true, trim: true, maxlength: 5000 },
    van: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // aan=null → broadcast (naar locatie of iedereen)
    aan: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    locatie: { type: String }, // null = platform-breed
    gelezen: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

berichtSchema.index({ aan: 1, createdAt: -1 });
berichtSchema.index({ van: 1, createdAt: -1 });

module.exports = mongoose.model('Bericht', berichtSchema);
