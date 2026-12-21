const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const LOCATIES = ['Pijnacker', 'Rotterdam', 'Zoetermeer', 'Delft', 'Naaldwijk', 'Poortugaal', 'Schiedam', 'Vlaardingen'];

const userSchema = new mongoose.Schema(
  {
    naam: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    wachtwoord: { type: String, required: true, minlength: 6, select: false },
    rol: {
      type: String,
      enum: ['ouder', 'vrijwilliger', 'coordinator', 'directie'],
      default: 'vrijwilliger',
    },
    // coordinator: de locatie die zij beheren
    locatie: { type: String, enum: [...LOCATIES, ''], default: '' },
    // vrijwilliger: leerlingen die aan hen zijn toegewezen
    toegewezenLeerlingen: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    // ouder: het kind dat aan hen is gekoppeld
    kind: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('wachtwoord')) return next();
  this.wachtwoord = await bcrypt.hash(this.wachtwoord, 10);
  next();
});

userSchema.methods.vergelijkWachtwoord = function (kandidaat) {
  return bcrypt.compare(kandidaat, this.wachtwoord);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.wachtwoord;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
module.exports.LOCATIES = LOCATIES;
