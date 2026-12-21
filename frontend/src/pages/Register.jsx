import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Register() {
  const [form, setForm] = useState({ naam: '', email: '', wachtwoord: '', rol: 'vrijwilliger' });
  const [fout, setFout] = useState('');
  const [bezig, setBezig] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try { await register(form.naam, form.email, form.wachtwoord, form.rol); navigate('/'); }
    catch (err) { setFout(err.response?.data?.message || 'Registreren mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <div className="formulier-pagina">
      <h1>Registreren</h1>
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="naam">Naam</label>
        <input id="naam" type="text" value={form.naam} onChange={set('naam')} required />
        <label htmlFor="email">E-mailadres</label>
        <input id="email" type="email" value={form.email} onChange={set('email')} required />
        <label htmlFor="wachtwoord">Wachtwoord</label>
        <input id="wachtwoord" type="password" minLength={6} value={form.wachtwoord} onChange={set('wachtwoord')} required />
        <label htmlFor="rol">Rol</label>
        <select id="rol" value={form.rol} onChange={set('rol')}>
          <option value="vrijwilliger">Vrijwilliger (alleen-lezen)</option>
          <option value="hoofdtrainer">Hoofdtrainer</option>
          <option value="coordinator">Coördinator</option>
        </select>
        <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Bezig...' : 'Registreren'}</button>
      </form>
      <p>Al een account? <Link to="/login">Log hier in</Link></p>
    </div>
  );
}

export default Register;
