import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';

function WachtwoordResetten() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [wachtwoord, setWachtwoord] = useState('');
  const [herhaal, setHerhaal] = useState('');
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout('');
    if (wachtwoord !== herhaal) return setFout('Wachtwoorden komen niet overeen');
    if (wachtwoord.length < 6) return setFout('Wachtwoord moet minimaal 6 tekens zijn');
    setBezig(true);
    try {
      await apiClient.post(`/auth/wachtwoord-resetten/${token}`, { wachtwoord });
      navigate('/login', { state: { melding: 'Wachtwoord gewijzigd, je kunt nu inloggen.' } });
    } catch (err) { setFout(err.response?.data?.message || 'Reset mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <div className="formulier-pagina">
      <div className="formulier-logo"><Link to="/">Het Startblok</Link></div>
      <h1>Nieuw wachtwoord</h1>
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="ww">Nieuw wachtwoord</label>
        <input id="ww" type="password" value={wachtwoord} onChange={e => setWachtwoord(e.target.value)} required autoFocus minLength={6} />
        <label htmlFor="hww">Herhaal wachtwoord</label>
        <input id="hww" type="password" value={herhaal} onChange={e => setHerhaal(e.target.value)} required minLength={6} />
        <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Opslaan...' : 'Wachtwoord opslaan'}</button>
      </form>
    </div>
  );
}

export default WachtwoordResetten;
