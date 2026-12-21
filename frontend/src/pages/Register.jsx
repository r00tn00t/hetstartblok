import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Register() {
  const [form, setForm] = useState({ naam: '', email: '', wachtwoord: '' });
  const [succes, setSucces] = useState('');
  const [fout, setFout] = useState('');
  const [bezig, setBezig] = useState(false);
  const { user, register } = useAuth();
  const navigate = useNavigate();

  if (user?.rol !== 'directie') {
    return (
      <div className="formulier-pagina">
        <p className="melding melding-fout">Alleen directie kan nieuwe accounts aanmaken.</p>
      </div>
    );
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setSucces(''); setBezig(true);
    try {
      const nieuweGebruiker = await register(form.naam, form.email, form.wachtwoord);
      setSucces(`Account aangemaakt voor ${nieuweGebruiker.naam}. Rol kan worden ingesteld via Gebruikersbeheer.`);
      setForm({ naam: '', email: '', wachtwoord: '' });
    }
    catch (err) { setFout(err.response?.data?.message || 'Registreren mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <div className="formulier-pagina">
      <h1>Nieuw account aanmaken</h1>
      <p>Het nieuwe account krijgt standaard de rol <strong>vrijwilliger</strong>. Pas de rol daarna aan via <button type="button" className="btn-link" onClick={() => navigate('/gebruikers')}>Gebruikersbeheer</button>.</p>
      {fout && <p className="melding melding-fout" role="alert">{fout}</p>}
      {succes && <p className="melding melding-succes" role="status">{succes}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="naam">Naam</label>
        <input id="naam" type="text" value={form.naam} onChange={set('naam')} required />
        <label htmlFor="email">E-mailadres</label>
        <input id="email" type="email" value={form.email} onChange={set('email')} required />
        <label htmlFor="wachtwoord">Tijdelijk wachtwoord (min. 10 tekens)</label>
        <input id="wachtwoord" type="password" minLength={10} value={form.wachtwoord} onChange={set('wachtwoord')} required />
        <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Bezig...' : 'Account aanmaken'}</button>
      </form>
    </div>
  );
}

export default Register;
