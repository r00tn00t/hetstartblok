import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { ROL_LABEL, magAanmaken, magGebruikers, magBadindeling } from '../utils/rollen';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <header>
      <div className="navbar-topbalk">
        {user ? (
          <>
            <span className="navbar-gebruiker">{user.naam} · {ROL_LABEL[user.rol] || user.rol}{user.locatie ? ` · ${user.locatie}` : ''}</span>
            <button type="button" onClick={handleLogout}>Uitloggen</button>
          </>
        ) : (
          <>
            <Link to="/login">Inloggen</Link>
            <Link to="/registreren">Registreren</Link>
          </>
        )}
      </div>
      <nav className="navbar-hoofdbalk" aria-label="Hoofdnavigatie">
        <Link to="/" className="navbar-merk">Het Startblok</Link>
        {user && (
          <div className="navbar-links">
            <Link to="/">Leerlingen</Link>
            {magBadindeling(user.rol) && <Link to="/badindeling">Badindeling</Link>}
            {user.rol !== 'ouder' && <Link to="/aanwezigheid">Aanwezigheid</Link>}
            {magBadindeling(user.rol) && <Link to="/aanwezigheid/dashboard">Dashboard</Link>}
            {user.rol !== 'ouder' && <Link to="/rooster">Rooster</Link>}
            <Link to="/agenda">Agenda</Link>
            <Link to="/berichten">Berichten</Link>
            <Link to="/kennis">Kennispagina</Link>
            {magAanmaken(user.rol) && <Link to="/leerlingen/nieuw">Nieuwe leerling</Link>}
            <Link to="/ideeen">Ideeënbus</Link>
            {magBadindeling(user.rol) && <Link to="/diploma-eisen">Diploma-eisen</Link>}
            {magGebruikers(user.rol) && <Link to="/gebruikers">Gebruikersbeheer</Link>}
            {magGebruikers(user.rol) && <Link to="/auditlog">Auditlog</Link>}
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
