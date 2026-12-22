import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Login() {
  const [email, setEmail] = useState('');
  const [wachtwoord, setWachtwoord] = useState('');
  const [fout, setFout] = useState('');
  const [bezig, setBezig] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try { await login(email, wachtwoord); navigate('/'); }
    catch (err) { setFout(err.response?.data?.message || 'Inloggen mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <div className="formulier-pagina">
      <div className="formulier-logo"><Link to="/">Het Startblok</Link></div>
      <h1>Inloggen</h1>
      {state?.melding && <p className="melding melding-ok">{state.melding}</p>}
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="email">E-mailadres</label>
        <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <label htmlFor="wachtwoord">Wachtwoord</label>
        <input id="wachtwoord" type="password" value={wachtwoord} onChange={e => setWachtwoord(e.target.value)} required />
        <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Bezig...' : 'Inloggen'}</button>
      </form>
      <p style={{ marginTop: 16 }}><Link to="/wachtwoord-vergeten">Wachtwoord vergeten?</Link></p>
      <p>Nog geen account? <Link to="/registreren">Registreer hier</Link></p>
    </div>
  );
}

export default Login;
