const https = require('https');
const AuditLog = require('../models/AuditLog');

const SNELSTART_TOKEN_URL = 'https://auth.snelstart.nl/b2b/token';
const SNELSTART_API_URL = 'https://b2bapi.snelstart.nl/v2';

let cachedToken = null;
let tokenVerlooptOp = null;

async function haalToken() {
  if (cachedToken && tokenVerlooptOp && Date.now() < tokenVerlooptOp - 60000) {
    return cachedToken;
  }

  const { SNELSTART_CLIENT_ID, SNELSTART_CLIENT_SECRET } = process.env;
  if (!SNELSTART_CLIENT_ID || !SNELSTART_CLIENT_SECRET) {
    throw new Error('SnelStart credentials niet geconfigureerd (SNELSTART_CLIENT_ID / SNELSTART_CLIENT_SECRET)');
  }

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: SNELSTART_CLIENT_ID,
    client_secret: SNELSTART_CLIENT_SECRET,
  });

  const res = await fetch(SNELSTART_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    const tekst = await res.text();
    throw new Error(`SnelStart token fout ${res.status}: ${tekst}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenVerlooptOp = Date.now() + (data.expires_in || 3600) * 1000;
  return cachedToken;
}

async function snelstartVerzoek(methode, pad, lichaam = null) {
  const token = await haalToken();
  const opties = {
    method: methode,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  };
  if (lichaam) opties.body = JSON.stringify(lichaam);

  const res = await fetch(`${SNELSTART_API_URL}${pad}`, opties);
  if (!res.ok) {
    const tekst = await res.text();
    throw new Error(`SnelStart API ${methode} ${pad} fout ${res.status}: ${tekst}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// Haal alle relaties (klanten) op
async function haalRelaties(zoekterm = '') {
  const pad = zoekterm ? `/relaties?zoekterm=${encodeURIComponent(zoekterm)}` : '/relaties';
  return snelstartVerzoek('GET', pad);
}

// Maak een nieuwe relatie aan voor een ouder/leerling
async function maakRelatie({ naam, email, adres, postcode, plaats }) {
  return snelstartVerzoek('POST', '/relaties', {
    naam,
    relatieSoort: ['Klant'],
    email,
    address: adres ? { straat: adres, postcode, plaats } : undefined,
  });
}

// Haal alle grootboekrekeningen op (voor facturatie)
async function haalGrootboekrekeningen() {
  return snelstartVerzoek('GET', '/grootboekrekeningen');
}

// Maak een verkoopboeking (factuur) aan
async function maakFactuur({ relatieid, omschrijving, bedragInclBtw, btwPercentage = 21, grootboekRekeningId }) {
  const netto = bedragInclBtw / (1 + btwPercentage / 100);
  const btwBedrag = bedragInclBtw - netto;

  return snelstartVerzoek('POST', '/verkoopboekingen', {
    relatie: { id: relatieid },
    omschrijving,
    datum: new Date().toISOString().split('T')[0],
    vervalDatum: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
    boekingsregels: [
      {
        grootboekrekening: { id: grootboekRekeningId },
        omschrijving,
        bedrag: netto.toFixed(2),
        btwPercentage,
        btwBedrag: btwBedrag.toFixed(2),
      },
    ],
  });
}

module.exports = { haalRelaties, maakRelatie, haalGrootboekrekeningen, maakFactuur };
