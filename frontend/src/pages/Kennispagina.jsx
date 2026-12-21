import { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

// Envoz-gebaseerde categorieen
const CATEGORIEEN = [
  'Envoz aanpak', 'Down-syndroom', 'Autisme / ASS', 'ADHD',
  'Motorische beperking', 'Visuele beperking', 'Auditieve beperking',
  'Verstandelijke beperking', 'Overig',
];

const CATEGORIE_ICON = {
  'Envoz aanpak': '🏊', 'Down-syndroom': '🧬', 'Autisme / ASS': '🧩', 'ADHD': '⚡',
  'Motorische beperking': '🦽', 'Visuele beperking': '👁️', 'Auditieve beperking': '👂',
  'Verstandelijke beperking': '🧠', 'Overig': '📋',
};

// Envoz-gebaseerde startersinhoud per categorie
const STARTER_INHOUD = {
  'Envoz aanpak': `**Over ENVOZ**
ENVOZ geeft internationaal erkende zwemdiploma's uit (IFSTA) en is in 2022 overgestapt op lateraal leren. De centrale vraag is niet meer "Hoe goed ben je?" maar "Hoe bén je goed?" — passend bij de mogelijkheden van ieder kind.

**Verkeerslichtmethode**
Elke diplomalijn bestaat uit 3 niveaus:
- 🟢 Starter (eerste diploma) — basisveiligheid en watergewenning
- 🟡 Prestatie (tweede diploma) — techniek en uithouding uitbreiden
- 🔴 Survival/Vaardig (derde diploma) — zelfredzaamheid in het water

**Diplomalijnen**
- Zwemstarter → Zwemprestatie → Zwemdiploma ABC-survival
- Zwemvaardig (inclusief- en aangepast zwemmen)
- Zwemsurvival (zelfredzaamheid)

**Lateraal leren — kernprincipes**
1. Probleemoplossend denken stimuleren, niet kopiëren
2. Kennis toepassen in verschillende contexten
3. Creativiteit: er zijn honderden zwemslagen wereldwijd — geen kind hoeft per se schoolslag te leren
4. Doel voorop: veiligheid én plezier, de bewegingsweg is een middel
5. Individueel maatwerk: "Wat kan dit kind?" i.p.v. "Voldoet dit kind aan de norm?"

**ENVOZ masterclasses**
ENVOZ biedt specifieke trainingen voor lesgeven aan kinderen met bijzondere eigenschappen:
- Masterclass "Kinderen met een Bijzondere Eigenschap" — praktische handvatten voor aanpassing
- Masterclass "ADHD en autisme in de zwemles"
- Jaarlijkse dag "Zwemles Buiten de Lijntjes" — vernieuwen en grenzen verkennen

Meer info: www.envoz.nl`,

  'Down-syndroom': `**Wat te weten**
Kinderen met het Down-syndroom leren vaak in een hoog tempo via herhaling en positieve bekrachtiging. Ze houden van structuur en duidelijke communicatie.

**Envoz aanpak: lateraal leren**
Stel de vraag "Hoe bén dit kind goed in het water?" — niet welke slag het correct kan uitvoeren. Focus op zelfredzaamheid (Zwemsurvival-lijn) in plaats van technisch perfecte zwemslagen.

**Diplomalijn**
De Zwemvaardig-lijn is vaak het meest passend. Bespreek met ouders welke diplomalijn bij het kind aansluit.

**Medische aandachtspunten**
- Let op atlanto-axiale instabiliteit (nek) — vermijd duiken, rollen of snelle rotaties zonder toestemming van arts
- Hartproblemen komen vaker voor — vraag ouders naar medische achtergrond
- Hypotonie (slappe spieren) is veelvoorkomend — geef extra ondersteuning bij drijfhulpmiddelen

**Tips in het water**
- Gebruik korte, duidelijke instructies (max. 1-2 stappen tegelijk)
- Herhaal oefeningen regelmatig — consistent en voorspelbaar
- Geef veel positieve feedback direct na de goede beweging
- Stem het tempo af op het kind, niet op de groep
- Visuele demonstratie werkt beter dan verbale uitleg
- Bouw watervertrouwen op vóór je diepwater introduceert`,

  'Autisme / ASS': `**Wat te weten**
Kinderen met autisme kunnen moeite hebben met onverwachte situaties, sensorische prikkels en sociale interactie. Structuur en voorspelbaarheid zijn essentieel.

**Envoz aanpak: lateraal leren**
Autistische kinderen leren vaak goed via herhaling van vaste routines. Lateraal leren werkt door hen dezelfde veiligheidsuitdaging op meerdere manieren te laten oplossen — maar introduceer variatie geleidelijk.

**Sensorische aandachtspunten**
- Waterbewegingen, chlorgeur en geluiden kunnen overweldigend zijn
- Begin altijd met dezelfde routine (lockerroom → douche → bad)
- Verklein prikkels: gebruik rustige baan, zachtere stem, vermijd fluitjes

**Tips in het water**
- Kondig altijd van tevoren aan wat er gaat gebeuren ("Nu gaan we kopje onder")
- Vermijd onverwachte aanrakingen — vraag altijd eerst
- Gebruik visuele ondersteuning: platen, pictogrammen, tijdsindicator
- Geef de leerling tijd om te wennen — dwing niets
- Vaste plek in het bad, zelfde instructeur indien mogelijk
- Korte lessen met vaste begin- en eindrituelen
- Meltdown: reageer rustig, verminder prikkels, wacht af`,

  'ADHD': `**Wat te weten**
Kinderen met ADHD hebben moeite met aandacht vasthouden en impulscontrole. Ze hebben veel energie die wél productief ingezet kan worden in het water.

**Envoz aanpak: lateraal leren**
ADHD-kinderen leren uitstekend via beweegspellen en probleemoplossende activiteiten. Laat ze bewegen terwijl ze leren — niet stilstaan en luisteren.

**ENVOZ masterclass**
ENVOZ biedt de masterclass "ADHD en autisme in de zwemles" — praktische handvatten voor in de lesomgeving. Zie www.envoz.nl voor data.

**Tips in het water**
- Wissel oefeningen elke 3-5 minuten af — variatie houdt aandacht vast
- Geef korte, directe instructies (max. 1 opdracht per keer)
- Gebruik energie: spelelementen, uitdagingen, "race naar de andere kant"
- Positief gedrag direct belonen, negeer klein storend gedrag
- Duidelijke lesstructuur: begin vaste warming-up, kern, afsluiting
- Zit naast/voor het kind, niet achter — oogcontact tijdens instructie
- Regels herhalen in begin van elke les (max. 3 regels)
- Zorg voor weinig afleidingen in de omgeving
- Betrek het kind: laat het oplossingen bedenken, geef kleine verantwoordelijkheid`,

  'Motorische beperking': `**Wat te weten**
Motorische beperkingen variëren sterk: spierziekte (SMA, DMD), cerebrale parese (CP), amputatie, spasticiteit. Stem de les altijd af op het individu.

**Envoz aanpak: lateraal leren**
De Zwemvaardig- en Zwemsurvival-lijn zijn ontworpen voor zelfredzaamheid, niet voor technisch "correcte" zwemslagen. Een kind met CP kan een eigen effectieve zweistijl ontwikkelen.

**Vóór de les**
- Bespreek met ouders/fysiotherapeut welke bewegingen veilig zijn
- Vraag naar spasticiteitspatronen — koud water kan spasticiteit verhogen
- Noteer aandachtspunten in het leerlingprofiel

**Tips in het water**
- Gebruik drijfhulpmiddelen waar nodig — pas aan op mogelijkheden
- Let op watertemperatuur: koude triggers spasticiteit
- Laat het kind zelf tempo bepalen — dwing geen versnelling
- Pas de oefening aan: "Hoe kan jij deze veiligheidsuitdaging oplossen?"
- Geef aanpassingen als voorziening, niet als uitzondering
- Deel de baan bij voorkeur met andere kinderen — normaliseer`,

  'Visuele beperking': `**Wat te weten**
Visuele beperkingen variëren van laag zichtvermogen tot volledige blindheid. Het water is voor deze kinderen vaak een omgeving waar ze meer gelijk zijn aan anderen.

**Envoz aanpak**
Zelfredzaamheid staat centraal (Zwemsurvival-lijn). Oriëntatie in het water is een kerndoel.

**Oriëntatie en veiligheid**
- Leer het kind de lay-out van het bad kennen via aanraking
- Gebruik vaste herkenningspunten (muur, lijn, rand)
- Kondig altijd aan wat je gaat doen vóór je het doet
- Gebruik een vast tik-signaal op de schouder voor richtingswisseling

**Tips in het water**
- Begeleid de eerste keer met handcontact naar veiligheid
- Mondeling beschrijven wat anderen doen helpt bij imitatie
- Laat het kind de juiste beweging voelen (passive movement)
- Vertrouwen in het water is de eerste prioriteit
- Gebruik consistent dezelfde verbale commando's`,

  'Auditieve beperking': `**Wat te weten**
Kinderen met gehoorverlies communiceren via gebarentaal, mondlezen of auditieve hulpmiddelen. Cochleaire implantaten worden vóór het water uitgedaan.

**Envoz aanpak**
Visuele instructie is de primaire leerstrategie. Dit past goed bij de demonstratie-gerichte aanpak van lateraal leren.

**Communicatie**
- Sta altijd voor het kind zodat ze je mond kunnen lezen
- Maak oogcontact vóór je begint met instrueren
- Gebruik handgebaren en visuele signalen (rood/groen vlagje)
- Draai nooit weg van het kind tijdens het praten
- Cochleaire implantaten gaan UIT in het water — plan alternatieve communicatie

**Tips in het water**
- Demonstratie is altijd de eerste stap — toon, laat niet alleen horen
- Gebruik tikken op het water als aandachtssignaal
- Zorg dat lichtomstandigheden mondlezen mogelijk maken
- Groepsles: positioneer kind met zicht op jou én de groep`,

  'Verstandelijke beperking': `**Wat te weten**
Verstandelijke beperkingen variëren sterk in ernst. Leersnelheid is lager, maar leerplezier kan hoog zijn. Herhaling en beloning zijn essentieel.

**Envoz aanpak: lateraal leren**
De laterale aanpak past goed: focus op "wat kan dit kind?" en bouw op sterke punten. Veiligheid en plezier zijn het doel — de techniek is een middel.

**Lesstrategie**
- Kleine stappen met veel herhaling
- Vaste lesroutine — elke les hetzelfde beginpunt
- Positieve bekrachtiging direct na gewenst gedrag
- Eenvoudige taal: korte zinnen, concrete woorden
- Visuele ondersteuning: platen, gebaren, demonstratie

**Tips in het water**
- Bouw op successen — liever een kleine uitdaging die slaagt
- Betrek ouders: thuis oefenen versterkt het leerproces
- Noteer leerdoelen per kind in het leerlingprofiel
- Feestelijk diploma-moment geeft trots en motivatie`,

  'Overig': `**Meerdere beperkingen (meervoudig)**
Bij kinderen met meerdere beperkingen geldt altijd: werk individueel en raadpleeg ouders/begeleiders voor het eerste contact.

**ENVOZ advies**
Vraag altijd: "Hoe bén dit kind goed in het water?" — niet welke norm het moet halen.

**Algemene richtlijnen**
- Bespreek met ouders/begeleiders: wat werkt thuis? Wat zijn triggers?
- Noteer specifieke aandachtspunten in het leerlingprofiel
- Stem diplomalijn af op reële doelen (zelfredzaamheid > techniek)
- Raadpleeg bij twijfel de ENVOZ masterclass of contacteer ENVOZ

**Noodprocedure**
- Zorg altijd dat je weet hoe je het kind uit het water helpt
- Noteer in het leerlingprofiel: medicatie, epilepsie, allergie, noodcontact`,
};

function renderInhoud(tekst) {
  const regels = tekst.split('\n');
  const result = [];
  let inLijst = false;
  let lijstItems = [];

  const sluitLijst = () => {
    if (inLijst) {
      result.push(<ul key={`ul-${result.length}`} style={{ margin: '0.2em 0 0.4em 1.2em', padding: 0 }}>{lijstItems}</ul>);
      lijstItems = [];
      inLijst = false;
    }
  };

  regels.forEach((regel, i) => {
    const bold = DOMPurify.sanitize(
      regel.replace(/\*\*(.*?)\*\*/g, (_, t) => `<strong>${t}</strong>`),
      { ALLOWED_TAGS: ['strong', 'em'], ALLOWED_ATTR: [] }
    );
    if (regel.startsWith('- ')) {
      inLijst = true;
      lijstItems.push(<li key={i} dangerouslySetInnerHTML={{ __html: bold.slice(2) }} style={{ marginBottom: 2 }} />);
    } else if (/^\d+\./.test(regel)) {
      inLijst = true;
      lijstItems.push(<li key={i} dangerouslySetInnerHTML={{ __html: bold.replace(/^\d+\. /, '') }} style={{ marginBottom: 2 }} />);
    } else {
      sluitLijst();
      if (regel === '') {
        result.push(<div key={i} style={{ height: '0.5em' }} />);
      } else if (regel.startsWith('**') && regel.endsWith('**')) {
        result.push(<div key={i} style={{ fontWeight: 700, marginTop: '0.75em', marginBottom: '0.15em', color: 'var(--primair)' }} dangerouslySetInnerHTML={{ __html: bold }} />);
      } else {
        result.push(<div key={i} dangerouslySetInnerHTML={{ __html: bold }} />);
      }
    }
  });
  sluitLijst();
  return result;
}

function ArtikelKaart({ artikel, kanBeheren, onVerwijder, bevestigId, setBevestigId }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="kaart" style={{ cursor: 'default', marginBottom: '0.5rem' }}>
      <button type="button" aria-expanded={open} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', background: 'none', border: 'none', cursor: 'pointer', font: 'inherit', color: 'inherit', padding: 0, textAlign: 'left' }} onClick={() => setOpen(o => !o)}>
        <span style={{ fontWeight: 600 }}>{artikel.titel}</span>
        <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
          <span className="tekst-klein">{artikel.aangemaaktDoor?.naam}</span>
          {kanBeheren && (
            bevestigId === artikel._id ? (
              <>
                <button type="button" className="knop knop-gevaar knop-klein" onClick={e => { e.stopPropagation(); onVerwijder(artikel._id); }}>Ja</button>
                <button type="button" className="knop knop-secondair knop-klein" onClick={e => { e.stopPropagation(); setBevestigId(null); }}>Nee</button>
              </>
            ) : (
              <button type="button" className="knop knop-gevaar knop-klein" aria-label="Artikel verwijderen" onClick={e => { e.stopPropagation(); setBevestigId(artikel._id); }}>✕</button>
            )
          )}
          <span style={{ fontSize: 18, color: 'var(--accent)', userSelect: 'none' }} aria-hidden="true">{open ? '▲' : '▼'}</span>
        </div>
      </button>
      {open && (
        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.9rem', lineHeight: 1.75 }}>
          {renderInhoud(artikel.inhoud)}
        </div>
      )}
    </div>
  );
}

export default function Kennispagina() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);
  const [artikelen, setArtikelen] = useState([]);
  const [actieveCategorie, setActieveCategorie] = useState('Envoz aanpak');
  const [zoek, setZoek] = useState('');
  const [toonForm, setToonForm] = useState(false);
  const [toonStarterInhoud, setToonStarterInhoud] = useState(true);
  const [form, setForm] = useState({ titel: '', categorie: 'Envoz aanpak', inhoud: '', tags: '' });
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
      setForm({ titel: '', categorie: 'Envoz aanpak', inhoud: '', tags: '' });
      await haalArtikelen();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij opslaan'); }
    finally { setOpslaan(false); }
  };

  const [bevestigVerwijder, setBevestigVerwijder] = useState(null);

  const verwijder = async (id) => {
    try { await apiClient.delete(`/kennis/${id}`); setBevestigVerwijder(null); await haalArtikelen(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  const gefilterd = artikelen.filter(a =>
    a.categorie === actieveCategorie &&
    (!zoek || a.titel.toLowerCase().includes(zoek.toLowerCase()) || a.inhoud.toLowerCase().includes(zoek.toLowerCase()))
  );

  const starterInhoud = STARTER_INHOUD[actieveCategorie];

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Kennispagina</h1>
          <p className="tekst-klein" style={{ marginTop: 4 }}>
            Gebaseerd op ENVOZ-richtlijnen voor aangepast zwemonderwijs ·{' '}
            <a href="https://www.envoz.nl" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primair)' }}>www.envoz.nl</a>
          </p>
        </div>
        {kanBeheren && (
          <button className="knop knop-primair" onClick={() => setToonForm(!toonForm)}>
            {toonForm ? '✕ Annuleren' : '+ Artikel toevoegen'}
          </button>
        )}
      </div>

      <input className="invoerveld" style={{ marginBottom: '1.25rem' }} placeholder="Zoeken in kennisbank…" value={zoek} onChange={e => setZoek(e.target.value)} />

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
              <textarea className="invoer" style={{ width: '100%', minHeight: 160, resize: 'vertical', fontFamily: 'monospace' }} value={form.inhoud} onChange={e => setForm(f => ({ ...f, inhoud: e.target.value }))} required maxLength={10000} placeholder="Gebruik **dikgedrukt** voor titels, - voor opsommingen" />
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
          <button key={cat} onClick={() => { setActieveCategorie(cat); setToonStarterInhoud(true); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: `1.5px solid ${actieveCategorie === cat ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 20, background: actieveCategorie === cat ? 'var(--accent-licht)' : 'var(--bg-kaart)', color: actieveCategorie === cat ? 'var(--accent)' : 'var(--tekst-zacht)', fontWeight: actieveCategorie === cat ? 700 : 400, cursor: 'pointer', fontSize: 13, transition: 'all .15s' }}>
            {CATEGORIE_ICON[cat]} {cat}
          </button>
        ))}
      </div>

      {/* ENVOZ basisinhoud */}
      {starterInhoud && (
        <div className="kaart" style={{ marginBottom: '1.25rem', borderLeft: `4px solid var(--primair)`, cursor: 'default' }}>
          <button type="button" aria-expanded={toonStarterInhoud} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: toonStarterInhoud ? '0.75rem' : 0, cursor: 'pointer', width: '100%', background: 'none', border: 'none', font: 'inherit', color: 'inherit', padding: 0, textAlign: 'left' }} onClick={() => setToonStarterInhoud(o => !o)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }} aria-hidden="true">{CATEGORIE_ICON[actieveCategorie]}</span>
              <span style={{ fontWeight: 700 }}>{actieveCategorie}</span>
              <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700 }}>ENVOZ richtlijn</span>
            </div>
            <span style={{ fontSize: 16, color: 'var(--tekst-zacht)' }} aria-hidden="true">{toonStarterInhoud ? '▲' : '▼'}</span>
          </button>
          {toonStarterInhoud && (
            <div style={{ fontSize: '0.9rem', lineHeight: 1.75, paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              {renderInhoud(starterInhoud)}
            </div>
          )}
        </div>
      )}

      {/* Gebruikersartikelen */}
      {gefilterd.length > 0 && (
        <>
          <h2 style={{ marginBottom: '0.75rem' }}>Aanvullende artikelen</h2>
          {gefilterd.map(artikel => (
            <ArtikelKaart key={artikel._id} artikel={artikel} kanBeheren={kanBeheren} onVerwijder={verwijder} bevestigId={bevestigVerwijder} setBevestigId={setBevestigVerwijder} />
          ))}
        </>
      )}
      {gefilterd.length === 0 && kanBeheren && (
        <div style={{ padding: '1rem', background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
          <p className="tekst-klein" style={{ margin: 0 }}>Voeg aanvullende artikelen toe via de knop bovenaan.</p>
        </div>
      )}
    </div>
  );
}
