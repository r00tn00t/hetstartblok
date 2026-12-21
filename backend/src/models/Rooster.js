const mongoose = require('mongoose');

const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];

const roosterSchema = new mongoose.Schema(
  {
    locatie: { type: String, required: true },
    dag: { type: String, enum: DAGEN, required: true },
    vanTijd: { type: String, required: true }, // "09:00"
    totTijd: { type: String, required: true }, // "10:00"
    activiteit: { type: String, required: true, trim: true },
    vrijwilligers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxDeelnemers: { type: Number, default: 0 },
    notitie: { type: String, trim: true, maxlength: 500 },
    actief: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rooster', roosterSchema);
module.exports.DAGEN = DAGEN;
