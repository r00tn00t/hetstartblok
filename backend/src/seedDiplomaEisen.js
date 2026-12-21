/**
 * Seed script: ENVOZ Zwemdiploma ABC-survival eisen
 * Run: node src/seedDiplomaEisen.js
 * Vereist: MONGODB_URI in omgeving of .env
 */
require('dotenv').config();
const mongoose = require('mongoose');
const DiplomaEisen = require('./models/DiplomaEisen');

const MONGO_URI = process.env.MONGODB_URI;
if (!MONGO_URI) {
  console.error('MONGODB_URI niet ingesteld');
  process.exit(1);
}

const eisen = [
  {
    diplomaNaam: 'Zwemdiploma Survival A',
    lijn: 'Zwemsurvival A',
    omschrijving:
      'Combineert zwemplezier met zwemveiligheid. Niveau: beginnend zwemmer. ' +
      'Kledingeisen (gekleed gedeelte): zwemkleding, T-shirt, lange broek en schoenen.',
    activiteiten: ['Zwemsurvival A'],
    onderdelen: [
      // --- Gekleed in zwemkleding, T-shirt, lange broek en schoenen ---
      {
        tekst: 'Te water met een sprong naar keuze, waarbij de zwemmer geheel onder water gaat. Watertrappend een draai van 360° maken, om zich heen kijken. Daarna onder water zwemmen: onder een zwembadlijn of zwemnoodle door, zonder aanraken.',
        categorie: 'Gekleed (T-shirt, broek, schoenen)',
        verplicht: true,
      },
      {
        tekst: 'Erkende borstslag (voorkeur: schoolslag) over 25 meter, gevolgd door erkende rugslag (voorkeur: enkelvoudige rugslag) over 25 meter.',
        categorie: 'Gekleed (T-shirt, broek, schoenen)',
        verplicht: true,
      },
      {
        tekst: 'Zelfstandig het water uitklimmen, zonder gebruik te maken van een trap. Bij een hoge kant: eerst op een drijvende mat klimmen.',
        categorie: 'Gekleed (T-shirt, broek, schoenen)',
        verplicht: true,
      },
      // --- Gekleed in zwemkleding ---
      {
        tekst: 'Kopsprong, geheel onder water. Oriëntatie onder water: iets pakken, aanraken of doorheen zwemmen op 3 m afstand, min. 1 m diepte. Daarna erkende borstslag 50 m, over mat klimmen, erkende rugslag 50 m, zelfstandig uitklimmen zonder trap.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Startsprong, 3 seconden gestrekt drijven. Daarna andere erkende borstslag (voorkeur: borstcrawl) over 8 meter.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Vanuit het water rugwaarts, tweebenige afzet tegen de kant. Andere erkende rugslag (voorkeur: rugcrawl) over 6 meter.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Boot/mat op min. 3 m. Hurk- of schredesprong te water. Klimmen op boot/mat, rugwaarts er af. Naar kant zwemmen, door hoepel of band klimmen. Dan op kant klimmen.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Rechtstandige sprong. Gelijkzijdig watertrappen gedurende 1 minuut. Bij ±30 sec: rechtstandig onderwater gaan en uitblazen. Daarna doorgaan met watertrappen.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
    ],
  },
  {
    diplomaNaam: 'Zwemdiploma Survival B',
    lijn: 'Zwemsurvival B',
    omschrijving:
      'Combineert zwemplezier met zwemveiligheid. Niveau: gevorderd zwemmer. ' +
      'Kledingeisen (gekleed gedeelte): zwemkleding, shirt met lange mouwen, lange broek en schoenen.',
    activiteiten: ['Zwemsurvival B'],
    onderdelen: [
      // --- Gekleed in zwemkleding, shirt met lange mouwen, lange broek en schoenen ---
      {
        tekst: 'Te water met een halve draai om de lengteas. Daarna 15 seconden rechtop watertrappen.',
        categorie: 'Gekleed (lange mouwen, broek, schoenen)',
        verplicht: true,
      },
      {
        tekst: 'Erkende borstslag (voorkeur: schoolslag) over 50 meter. Onder een mat door. Erkende rugslag (voorkeur: enkelvoudige rugslag) over 50 meter.',
        categorie: 'Gekleed (lange mouwen, broek, schoenen)',
        verplicht: true,
      },
      {
        tekst: 'Zelfstandig het water uitklimmen, zonder gebruik te maken van een trap.',
        categorie: 'Gekleed (lange mouwen, broek, schoenen)',
        verplicht: true,
      },
      // --- Gekleed in zwemkleding ---
      {
        tekst: 'Kopsprong, geheel onder water. Oriëntatie op 6 m afstand, min. 1,25 m diepte. Erkende borstslag (schoolslag) 100 m. Door hoepel op min. 1 m diepte. Direct over mat klimmen en rugwaarts er af laten vallen.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Erkende rugslag (enkelvoudige rugslag) over 75 meter. Zelfstandig uitklimmen zonder trap.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Startsprong, 3 seconden horizontaal uitdrijven. Andere erkende borstslag (voorkeur: borstcrawl) over 10 meter.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Schredesprong of hurksprong. Terug naar kant, ruggelings tweebenige afzet. Gestrekt lichaam 3 sec uitdrijven. Andere erkende rugslag (voorkeur: rugcrawl) over 10 meter.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Boot/mat op 3 m. Drenkeling-redder scenario: drenkeling valt zijwaarts/achterover, redders waarschuwen en roepen volwassene. Redders werpen/reiken zwemnoodle naar drenkeling en helpen aan boord.',
        categorie: 'Zelfredzaamheid',
        verplicht: true,
      },
      {
        tekst: 'Hurksprong naar omgeslagen boot/mat (met band eronder). Onder de boot blijven gedurende 5 seconden. Daarna onder water zakken en zwemmen naar een pylon 2 m verder op 1,30–1,80 m diepte.',
        categorie: 'Zelfredzaamheid',
        verplicht: true,
      },
      {
        tekst: 'Rol te water. Gedurende 1,5 minuten watertrappen. Mag 20 seconden met drijfhulpmiddel (PET-fles of bal) uitrusten en daarna doorgaan.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
    ],
  },
  {
    diplomaNaam: 'Zwemdiploma Survival C',
    lijn: 'Zwemsurvival C',
    omschrijving:
      'Combineert zwemplezier met zwemveiligheid. Niveau: volleerd zwemmer. ' +
      'Kledingeisen (gekleed gedeelte): zwemkleding, sweater met lange mouwen, lange broek, schoenen en een jas.',
    activiteiten: ['Zwemsurvival C'],
    onderdelen: [
      // --- Gekleed in zwemkleding, sweater, lange broek, schoenen en jas ---
      {
        tekst: 'Val achterwaarts te water, 15 sec watertrappen. Bal gegooid op ±2 m: naar bal zwemmen en terugwerpen naar kantpersoon.',
        categorie: 'Gekleed (sweater, broek, schoenen, jas)',
        verplicht: true,
      },
      {
        tekst: 'Erkende borstslag (schoolslag) 100 m: rond 50 m jas al zwemmend uittrekken. Onder mat door, op volgende mat klimmen, rol voorwaarts, erkende rugslag (enkelvoudige rugslag) 75 m waarbij laatste 50 m een bal meegenomen (kopgreep voorkeur).',
        categorie: 'Gekleed (sweater, broek, schoenen, jas)',
        verplicht: true,
      },
      {
        tekst: 'Bij kant aangekomen: bal afgeven aan kantpersoon. Zelfstandig uitklimmen zonder trap.',
        categorie: 'Gekleed (sweater, broek, schoenen, jas)',
        verplicht: true,
      },
      {
        tekst: 'Kopsprong, geheel onder water. Oriëntatie op 8 m afstand, min. 1,25 m diepte (pakken/aanraken/doorheen zwemmen).',
        categorie: 'Gekleed (sweater, broek, schoenen, jas)',
        verplicht: true,
      },
      {
        tekst: 'Medezwemmer als drenkeling vervoeren met zwemnoodle/rescue tube over 15 m naar de kant. Redder en drenkeling ver genoeg van elkaar zodat ze elkaar niet kunnen vastpakken.',
        categorie: 'Zelfredzaamheid',
        verplicht: true,
      },
      {
        tekst: 'Twee zwemmers van boot (achterwaarstse rol). Boot drijft weg. Redder zwemt naar kant, klimt via mat, pakt werpzak/touw, gooit naar drenkeling en trekt drenkeling naar kant.',
        categorie: 'Zelfredzaamheid',
        verplicht: true,
      },
      {
        tekst: 'Springen door grote band het water in. Onder water naar mat/zeil met gat, daarop klimmen. Met rollende techniek over mat/zeil met gat bewegen en op kant klimmen ("oevers kunnen brokkelen").',
        categorie: 'Zelfredzaamheid',
        verplicht: true,
      },
      // --- Gekleed in zwemkleding ---
      {
        tekst: 'Op tempo een erkende zwemslag over 25 meter.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Schredesprong of hurksprong, terugzwemmen. Dan 50 m in erkende rugslagen (enkelvoudige rugslag, rugcrawl) en 50 m in erkende borstslagen (schoolslag, borstcrawl), waarvan min. 15 m borstcrawl.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'Rechtstandige sprong. 2 m op rug wrikken richting hoofd, 2 m richting voeten. 30 sec gelijkzijdig watertrappen, 30 sec ongelijkzijdig watertrappen, 20 sec benen stil – alleen armbewegingen. Daarna naar eigen keuze uitklimmen.',
        categorie: 'Zwemkleding',
        verplicht: true,
      },
      {
        tekst: 'BONUS – Fiets te water: met speciaal geprepareerde fiets over mat het water in rijden en zichzelf redden.',
        categorie: 'Bonus',
        verplicht: false,
      },
    ],
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Verbonden met MongoDB');

  for (const data of eisen) {
    const bestaand = await DiplomaEisen.findOne({ lijn: data.lijn });
    if (bestaand) {
      console.log(`Overgeslagen (bestaat al): ${data.lijn}`);
      continue;
    }
    await DiplomaEisen.create(data);
    console.log(`Aangemaakt: ${data.lijn}`);
  }

  await mongoose.disconnect();
  console.log('Klaar.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
