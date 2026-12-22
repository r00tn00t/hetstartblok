/**
 * Eenmalig uitvoeren om het eerste directie-account aan te maken.
 * Gebruik: node src/seedAdmin.js
 * Of via Docker: docker compose exec backend node src/seedAdmin.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

const NAAM = process.env.SEED_NAAM || 'Beheerder';
const EMAIL = process.env.SEED_EMAIL || 'admin@hetstartblok.com';
const WACHTWOORD = process.env.SEED_WACHTWOORD || 'Welkom12345!';

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const bestaat = await User.findOne({ email: EMAIL.toLowerCase() });
  if (bestaat) {
    console.log(`Account ${EMAIL} bestaat al (rol: ${bestaat.rol}). Niets gewijzigd.`);
    return;
  }
  await User.create({ naam: NAAM, email: EMAIL, wachtwoord: WACHTWOORD, rol: 'directie', status: 'actief' });
  console.log(`Directie-account aangemaakt:`);
  console.log(`  E-mail:    ${EMAIL}`);
  console.log(`  Wachtwoord: ${WACHTWOORD}`);
  console.log(`  → Wijzig het wachtwoord direct na de eerste login!`);
}

run()
  .catch(err => { console.error('Fout:', err.message); process.exit(1); })
  .finally(() => mongoose.disconnect());
