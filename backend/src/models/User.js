const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const LOCATIES = ['Pijnacker', 'Rotterdam', 'Zoetermeer', 'Delft', 'Naaldwijk', 'Poortugaal', 'Schiedam', 'Vlaardingen'];

const userSchema = new mongoose.Schema(
  {
    naam: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    wachtwoord: { type: String, required: true, minlength: 10, select: false },
    rol: {
      type: String,
      enum: ['ouder', 'vrijwilliger', 'coordinator', 'directie'],
      default: 'vrijwilliger',
    },
    locatie: { type: String, enum: [...LOCATIES, ''], default: '' },
    toegewezenLeerlingen: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    kind: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
    status: {
      type: String,
      enum: ['actief', 'wacht_op_goedkeuring'],
      default: 'actief',
    },
    // Wachtwoord reset
    resetToken: { type: String, select: false },
    resetTokenVerloopt: { type: Date, select: false },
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

userSchema.methods.maakResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetTokenVerloopt = new Date(Date.now() + 60 * 60 * 1000); // 1 uur
  return token; // stuur de ongehashte versie naar de gebruiker
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.wachtwoord;
  delete obj.resetToken;
  delete obj.resetTokenVerloopt;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
module.exports.LOCATIES = LOCATIES;
