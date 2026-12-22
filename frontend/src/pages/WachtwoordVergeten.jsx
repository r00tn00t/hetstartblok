import { useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';

function WachtwoordVergeten() {
  const [email, setEmail] = useState('');
  const [verstuurd, setVerstuurd] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try {
      await apiClient.post('/auth/wachtwoord-vergeten', { email });
      setVerstuurd(true);
    } catch (err) { setFout(err.response?.data?.message || 'Er is iets misgegaan'); }
    finally { setBezig(false); }
  };

  return (
    <div className="formulier-pagina">
      <div className="formulier-logo"><Link to="/">Het Startblok</Link></div>
      <h1>Wachtwoord vergeten</h1>
      {verstuurd ? (
        <div className="melding melding-ok">
          <strong>Gelukt!</strong><br />
          Als dit e-mailadres bekend is, ontvang je een reset-link. Controleer ook je spam.
          <br /><br />
          <Link to="/login" className="btn btn-blauw">Terug naar inloggen</Link>
        </div>
      ) : (
        <>
          <p style={{ color: 'var(--text-licht)', marginBottom: 20 }}>Vul je e-mailadres in en je ontvangt een link om je wachtwoord te resetten.</p>
          {fout && <p className="melding melding-fout">{fout}</p>}
          <form onSubmit={handleSubmit} className="formulier">
            <label htmlFor="email">E-mailadres</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
            <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Versturen...' : 'Stuur reset-link'}</button>
          </form>
          <p style={{ marginTop: 20, textAlign: 'center' }}><Link to="/login">Terug naar inloggen</Link></p>
        </>
      )}
    </div>
  );
}

export default WachtwoordVergeten;
