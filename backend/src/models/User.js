const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    naam: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    wachtwoord: { type: String, required: true, minlength: 6, select: false },
    rol: { type: String, enum: ['vrijwilliger', 'hoofdtrainer', 'coordinator'], default: 'vrijwilliger' },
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
