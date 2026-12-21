const xlsx = require('xlsx');
const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');
const { LOCATIES } = require('../models/User');

// Flexible kolomherkenning — Nederlandse en Engelse varianten
const KOLOM_MAP = {
  naam:                    ['naam', 'name', 'leerling', 'student'],
  geboortedatum:           ['geboortedatum', 'geboortedatuum', 'geboorte', 'dob', 'datum'],
  beperking:               ['beperking', 'diagnose', 'handicap', 'disability'],
  niveau:                  ['niveau', 'level', 'groep'],
  locatie:                 ['locatie', 'location', 'vestiging', 'zwembad'],
  activiteit:              ['activiteit', 'activity', 'les', 'activiteiten'],
  medischeAandachtspunten: ['medisch', 'medischeaandachtspunten', 'aandachtspunten', 'medical'],
  watWerktInWater:         ['watwerkt', 'watwerktinwater', 'watwerktgoed', 'wellwater'],
  watWerktNietInWater:     ['watwerkniet', 'watwerktnieinwater', 'werkniet'],
  'contactpersoon.naam':   ['contactnaam', 'contactpersoon', 'ouder', 'parent'],
  'contactpersoon.telefoon': ['telefoon', 'tel', 'phone', 'mobiel'],
  'contactpersoon.email':  ['contactemail', 'email', 'e-mail', 'mail'],
  'contactpersoon.relatie': ['relatie', 'relation'],
};

const herkenKolom = (kolomNaam) => {
  const norm = kolomNaam.toLowerCase().replace(/[\s_\-().]/g, '');
  for (const [veld, aliassen] of Object.entries(KOLOM_MAP)) {
    if (aliassen.some(a => norm.includes(a))) return veld;
  }
  return null;
};

const parseersRij = (rij, headers) => {
  const doc = { contactpersoon: {} };
  for (const [i, header] of headers.entries()) {
    const veld = herkenKolom(header);
    if (!veld) continue;
    const waarde = String(rij[i] ?? '').trim();
    if (veld.startsWith('contactpersoon.')) {
      const sub = veld.split('.')[1];
      doc.contactpersoon[sub] = waarde;
    } else {
      doc[veld] = waarde;
    }
  }
  return doc;
};

const parseExcel = (buffer) => {
  const wb = xlsx.read(buffer, { type: 'buffer', cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rijen = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  if (rijen.length < 2) return [];
  const headers = rijen[0].map(String);
  return rijen.slice(1).map(r => parseersRij(r, headers));
};

const parseCSV = (buffer) => {
  const wb = xlsx.read(buffer, { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rijen = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  if (rijen.length < 2) return [];
  const headers = rijen[0].map(String);
  return rijen.slice(1).map(r => parseersRij(r, headers));
};

const importeerStudenten = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Geen bestand ontvangen' });

    const isExcel = req.file.originalname.match(/\.xlsx?$/i);
    const rijen = isExcel ? parseExcel(req.file.buffer) : parseCSV(req.file.buffer);

    const resultaat = { aangemaakt: 0, overgeslagen: 0, fouten: [] };

    for (const rij of rijen) {
      if (!rij.naam || rij.naam.length < 2) { resultaat.overgeslagen++; continue; }

      // Valideer locatie
      if (rij.locatie && !LOCATIES.includes(rij.locatie)) {
        rij.locatie = '';
      }

      try {
        const student = await Student.create(rij);
        await AuditLog.create({
          gebruiker: req.user._id, gebruikerNaam: req.user.naam,
          actie: 'geimporteerd', model: 'Student',
          documentId: student._id, documentNaam: student.naam,
          details: { bron: req.file.originalname },
        });
        resultaat.aangemaakt++;
      } catch (err) {
        resultaat.fouten.push({ naam: rij.naam, fout: err.message });
      }
    }

    res.json({ message: `Import klaar: ${resultaat.aangemaakt} aangemaakt, ${resultaat.overgeslagen} overgeslagen, ${resultaat.fouten.length} fouten`, ...resultaat });
  } catch (error) { next(error); }
};

module.exports = { importeerStudenten };
