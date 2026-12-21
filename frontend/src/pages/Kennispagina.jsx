import { useState, useEffect } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

const CATEGORIEEN = [
  'Down-syndroom', 'Autisme', 'Motorische beperking', 'Visuele beperking',
  'Auditieve beperking', 'Verstandelijke beperking', 'ADHD', 'Overig',
];

const CATEGORIE_ICON = {
  'Down-syndroom': '🧬', 'Autisme': '🧩', 'Motorische beperking': '🦽',
  'Visuele beperking': '👁️', 'Auditieve beperking': '👂', 'Verstandelijke beperking': '🧠',
  'ADHD': '⚡', 'Overig': '📋',
};

// Ingebakken startersinhoud per categorie
const STARTER_INHOUD = {
  'Down-syndroom': `**Wat te weten**\nKinderen met het Down-syndroom leren vaak in een hoog tempo via herhaling en positieve bekrachtiging. Ze houden van structuur en duidelijke communicatie.

**Tips in het water**\n- Gebruik korte, duidelijke instructies\n- Herhaal oefeningen regelmatig\n- Geef veel positieve feedback\n- Let op atlanto-axiale instabiliteit (nek) — vermijd duiken of rollen\n- Bouw vertrouwen op voor je diep water introduceert`,
  'Autisme': `**Wat te weten**\nKinderen met autisme kunnen moeite hebben met onverwachte situaties, sensorische prikkels en sociale interactie. Structuur en voorspelbaarheid zijn key.

**Tips in het water**\n- Kondig altijd van tevoren aan wat er gaat gebeuren\n- Vermijd onverwachte aanrakingen\n- Let op sensorische gevoeligheid (geluid, licht, temperatuur)\n- Gebruik visuele ondersteuning (kaarten, pictogrammen)\n- Geef de leerling rustig de tijd`,
  'Motorische beperking': `**Wat te weten**\nAfhankelijk van de oorzaak (spierziekte, CP, amputatie) verschilt wat een kind kan. Stem de les altijd af op het individu.

**Tips in het water**\n- Gebruik drijfhulpmiddelen waar nodig\n- Pas de oefening aan op de mogelijkheden, niet de beperkingen\n- Laat het kind zelf tempo bepalen\n- Coördineer met ouders/fysiotherapeut over specifieke aandachtspunten`,
  'ADHD': `**Wat te weten**\nKinderen met ADHD hebben moeite met aandacht vasthouden en impulscontrole. Korte, afwisselende activiteiten werken het best.

**Tips in het water**\n- Wissel oefeningen regelmatig af (elke 3–5 minuten)\n- Geef duidelijke, korte instructies\n- Positief gedrag direct belonen\n- Structureer de les met een vast begin en einde\n- Zorg voor weinig afleidingen in de omgeving`,
};

function ArtikelKaart({ artikel, kanBeheren, onVerwijder }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="kaart" style={{ cursor: 'default', marginBottom: '0.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={() => setOpen(o => !o)}>
        <span style={{ fontWeight: 600, cursor: 'pointer' }}>{artikel.titel}</span>
        <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
          <span className="tekst-klein">{artikel.aangemaaktDoor?.naam}</span>
          {kanBeheren && <button className="knop knop-gevaar knop-klein" onClick={e => { e.stopPropagation(); onVerwijder(artikel._id); }}>✕</button>}
          <span style={{ fontSize: 18, color: 'var(--accent)', userSelect: 'none' }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.9rem', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
          {artikel.inhoud}
        </div>
      )}
    </div>
  );
}

export default function Kennispagina() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);
  const [artikelen, setArtikelen] = useState([]);
  const [actieveCategorie, setActieveCategorie] = useState(CATEGORIEEN[0]);
  const [zoek, setZoek] = useState('');
  const [toonForm, setToonForm] = useState(false);
  const [form, setForm] = useState({ titel: '', categorie: CATEGORIEEN[0], inhoud: '', tags: '' });
  const [opslaan, setOpslaan] = useState(false);
  const [fout, setFout] = useState('');

  const haalArtikelen = async () => {
    try {
      const { data } = await apiClient.get('/kennis');
      setArtikelen(data);
    } catch { /* stil falen */ }
  };

  useEffect(() => { haalArtikelen(); }, []);

  const slaOp = async (e) => {
    e.preventDefault();
    setOpslaan(true);
    try {
      await apiClient.post('/kennis', { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) });
      setToonForm(false);
      setForm({ titel: '', categorie: CATEGORIEEN[0], inhoud: '', tags: '' });
      await haalArtikelen();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij opslaan'); }
    finally { setOpslaan(false); }
  };

  const verwijder = async (id) => {
    if (!confirm('Verwijderen?')) return;
    try { await apiClient.delete(`/kennis/${id}`); await haalArtikelen(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  const gefilterd = artikelen.filter(a =>
    a.categorie === actieveCategorie &&
    (!zoek || a.titel.toLowerCase().includes(zoek.toLowerCase()) || a.inhoud.toLowerCase().includes(zoek.toLowerCase()))
  );

  const heeftStarterInhoud = STARTER_INHOUD[actieveCategorie];

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Kennispagina</h1>
          <p className="tekst-klein" style={{ marginTop: 4 }}>Lesgeven aan kinderen met een beperking</p>
        </div>
        {kanBeheren && (
          <button className="knop knop-primair" onClick={() => setToonForm(!toonForm)}>
            {toonForm ? '✕ Annuleren' : '+ Artikel toevoegen'}
          </button>
        )}
      </div>

      {/* Zoeken */}
      <input className="invoerveld" style={{ marginBottom: '1.25rem' }} placeholder="Zoeken in kennisbank…" value={zoek} onChange={e => setZoek(e.target.value)} />

      {/* Nieuw artikel formulier */}
      {toonForm && kanBeheren && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>Nieuw artikel</h2>
          <form onSubmit={slaOp}>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Categorie *</label>
              <select className="invoer" style={{ width: '100%' }} value={form.categorie} onChange={e => setForm(f => ({ ...f, categorie: e.target.value }))}>
                {CATEGORIEEN.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Titel *</label>
              <input className="invoer" style={{ width: '100%' }} value={form.titel} onChange={e => setForm(f => ({ ...f, titel: e.target.value }))} required maxLength={120} />
            </div>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Inhoud *</label>
              <textarea className="invoer" style={{ width: '100%', minHeight: 160, resize: 'vertical', fontFamily: 'monospace' }} value={form.inhoud} onChange={e => setForm(f => ({ ...f, inhoud: e.target.value }))} required maxLength={10000} placeholder="Gebruik **dikgedrukt** voor titels…" />
            </div>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Tags (kommagescheiden)</label>
              <input className="invoer" style={{ width: '100%' }} value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="veiligheid, instructie, communicatie" />
            </div>
            <button className="knop knop-primair" type="submit" disabled={opslaan}>{opslaan ? 'Bezig…' : 'Opslaan'}</button>
          </form>
        </div>
      )}

      {fout && <div className="melding-fout">{fout}</div>}

      {/* Categorietabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginBottom: '1.5rem' }}>
        {CATEGORIEEN.map(cat => (
          <button key={cat} onClick={() => setActieveCategorie(cat)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: `1.5px solid ${actieveCategorie === cat ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 20, background: actieveCategorie === cat ? 'var(--accent-licht)' : 'var(--bg-kaart)', color: actieveCategorie === cat ? 'var(--accent)' : 'var(--tekst-zacht)', fontWeight: actieveCategorie === cat ? 700 : 400, cursor: 'pointer', fontSize: 13, transition: 'all .15s' }}>
            {CATEGORIE_ICON[cat]} {cat}
          </button>
        ))}
      </div>

      {/* Ingebakken startersinhoud */}
      {heeftStarterInhoud && (
        <div className="kaart" style={{ marginBottom: '1.25rem', borderLeft: '4px solid var(--primair)', cursor: 'default' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem' }}>
            <span style={{ fontSize: 20 }}>{CATEGORIE_ICON[actieveCategorie]}</span>
            <span style={{ fontWeight: 700 }}>Basisinformatie — {actieveCategorie}</span>
            <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, background: 'var(--lichtblauw)', color: 'var(--primair)', fontWeight: 700 }}>Ingebakken</span>
          </div>
          <div style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
            {heeftStarterInhoud.replace(/\*\*(.*?)\*\*/g, (_, t) => t).split('\n').map((regel, i) => (
              <div key={i} style={{ fontWeight: regel.startsWith('**') ? 700 : 400, marginTop: regel === '' ? '0.5rem' : 0 }}>{regel.replace(/\*\*/g, '')}</div>
            ))}
          </div>
        </div>
      )}

      {/* Gebruikersartikelen */}
      {gefilterd.length === 0 && !heeftStarterInhoud ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2rem', cursor: 'default' }}>
          <p style={{ color: 'var(--tekst-zacht)', margin: 0 }}>Nog geen artikelen voor {actieveCategorie}.</p>
          {kanBeheren && <p className="tekst-klein" style={{ marginTop: 4 }}>Voeg het eerste artikel toe via de knop bovenaan.</p>}
        </div>
      ) : (
        gefilterd.map(artikel => (
          <ArtikelKaart key={artikel._id} artikel={artikel} kanBeheren={kanBeheren} onVerwijder={verwijder} />
        ))
      )}
    </div>
  );
}
