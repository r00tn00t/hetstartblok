import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { LOCATIES, ACTIVITEITEN } from '../utils/rollen';

function Register() {
  const [tab, setTab] = useState('vrijwilliger');
  const { registerVrijwilliger, registerOuder } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="formulier-pagina">
      <div className="formulier-logo"><Link to="/">Het Startblok</Link></div>
      <h1>Account aanmaken</h1>

      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 24, borderBottom: '2px solid var(--border)' }}>
        {[['vrijwilliger', 'Ik word vrijwilliger'], ['ouder', 'Ik meld mijn kind aan']].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: tab === id ? 700 : 400,
              color: tab === id ? 'var(--primair)' : 'var(--tekst)',
              borderBottom: tab === id ? '3px solid var(--primair)' : '3px solid transparent',
              marginBottom: -2,
              fontSize: '0.95rem',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'vrijwilliger' ? (
        <VrijwilligerForm onSuccess={() => navigate('/login', { state: { melding: 'Account aangemaakt! Je ontvangt bericht zodra het is goedgekeurd.' } })} registerVrijwilliger={registerVrijwilliger} />
      ) : (
        <OuderForm onSuccess={() => navigate('/')} registerOuder={registerOuder} />
      )}

      <p style={{ marginTop: 20 }}>Al een account? <Link to="/login">Inloggen</Link></p>
    </div>
  );
}

function VrijwilligerForm({ onSuccess, registerVrijwilliger }) {
  const [form, setForm] = useState({ naam: '', email: '', wachtwoord: '', locatie: '' });
  const [fout, setFout] = useState('');
  const [bezig, setBezig] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try {
      await registerVrijwilliger(form.naam, form.email, form.wachtwoord, form.locatie);
      onSuccess();
    } catch (err) { setFout(err.response?.data?.message || 'Registreren mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <>
      <p style={{ marginBottom: 16, color: 'var(--tekst-licht)', fontSize: '0.92rem' }}>
        Na registratie beoordeelt de coördinator of directie je aanvraag. Je ontvangt bericht zodra je toegang hebt.
      </p>
      {fout && <p className="melding melding-fout" role="alert">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="vw-naam">Naam</label>
        <input id="vw-naam" type="text" value={form.naam} onChange={set('naam')} required />

        <label htmlFor="vw-email">E-mailadres</label>
        <input id="vw-email" type="email" value={form.email} onChange={set('email')} required />

        <label htmlFor="vw-wachtwoord">Wachtwoord (min. 10 tekens)</label>
        <input id="vw-wachtwoord" type="password" minLength={10} value={form.wachtwoord} onChange={set('wachtwoord')} required />

        <label htmlFor="vw-locatie">Gewenste locatie</label>
        <select id="vw-locatie" value={form.locatie} onChange={set('locatie')}>
          <option value="">— kies locatie —</option>
          {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>

        <button type="submit" className="btn btn-primair" disabled={bezig}>
          {bezig ? 'Bezig...' : 'Aanvraag indienen'}
        </button>
      </form>
    </>
  );
}

function OuderForm({ onSuccess, registerOuder }) {
  const [form, setForm] = useState({
    naam: '', email: '', wachtwoord: '',
    kind: { naam: '', geboortedatum: '', locatie: '', activiteit: '', beperking: '' },
  });
  const [fout, setFout] = useState('');
  const [bezig, setBezig] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setKind = (k) => (e) => setForm(f => ({ ...f, kind: { ...f.kind, [k]: e.target.value } }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try {
      await registerOuder(form.naam, form.email, form.wachtwoord, form.kind);
      onSuccess();
    } catch (err) { setFout(err.response?.data?.message || 'Registreren mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <>
      <p style={{ marginBottom: 16, color: 'var(--tekst-licht)', fontSize: '0.92rem' }}>
        Maak een account aan en meld uw kind direct aan. U heeft daarna direct toegang tot de voortgang van uw kind.
      </p>
      {fout && <p className="melding melding-fout" role="alert">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <fieldset style={{ border: 'none', padding: 0, margin: '0 0 20px 0' }}>
          <legend style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 12 }}>Uw gegevens</legend>
          <label htmlFor="ou-naam">Naam</label>
          <input id="ou-naam" type="text" value={form.naam} onChange={set('naam')} required />
          <label htmlFor="ou-email">E-mailadres</label>
          <input id="ou-email" type="email" value={form.email} onChange={set('email')} required />
          <label htmlFor="ou-wachtwoord">Wachtwoord (min. 10 tekens)</label>
          <input id="ou-wachtwoord" type="password" minLength={10} value={form.wachtwoord} onChange={set('wachtwoord')} required />
        </fieldset>

        <fieldset style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '16px 16px 8px', margin: '0 0 20px 0' }}>
          <legend style={{ fontWeight: 700, fontSize: '1rem', padding: '0 8px' }}>Gegevens kind</legend>
          <label htmlFor="ki-naam">Naam kind</label>
          <input id="ki-naam" type="text" value={form.kind.naam} onChange={setKind('naam')} required />
          <label htmlFor="ki-geboortedatum">Geboortedatum</label>
          <input id="ki-geboortedatum" type="date" value={form.kind.geboortedatum} onChange={setKind('geboortedatum')} required />
          <label htmlFor="ki-locatie">Locatie</label>
          <select id="ki-locatie" value={form.kind.locatie} onChange={setKind('locatie')}>
            <option value="">— kies locatie —</option>
            {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <label htmlFor="ki-activiteit">Activiteit</label>
          <select id="ki-activiteit" value={form.kind.activiteit} onChange={setKind('activiteit')}>
            <option value="">— kies activiteit —</option>
            {ACTIVITEITEN.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <label htmlFor="ki-beperking">Beperking / bijzonderheden (optioneel)</label>
          <textarea id="ki-beperking" value={form.kind.beperking} onChange={setKind('beperking')} rows={3} style={{ resize: 'vertical' }} />
        </fieldset>

        <button type="submit" className="btn btn-primair" disabled={bezig}>
          {bezig ? 'Bezig...' : 'Account aanmaken & kind aanmelden'}
        </button>
      </form>
    </>
  );
}

export default Register;
