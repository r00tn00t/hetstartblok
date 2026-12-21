const mongoose = require('mongoose');

const ideeSchema = new mongoose.Schema(
  {
    titel: { type: String, required: true, trim: true, maxlength: 120 },
    beschrijving: { type: String, required: true, trim: true, maxlength: 2000 },
    ingestuurdDoor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['nieuw', 'in-behandeling', 'gepland', 'afgewezen'],
      default: 'nieuw',
    },
    stemmen: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reactie: { type: String, trim: true, maxlength: 1000 }, // coördinator/directie-reactie
  },
  { timestamps: true }
);

module.exports = mongoose.model('Idee', ideeSchema);
