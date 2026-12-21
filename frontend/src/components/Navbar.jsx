import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="navbar-merk"><Link to="/">Het Startblok</Link></div>
      <div className="navbar-links">
        {user ? (
          <>
            <Link to="/">Leerlingen</Link>
            {(user.rol === 'hoofdtrainer' || user.rol === 'coordinator') && <Link to="/leerlingen/nieuw">Nieuwe leerling</Link>}
            <span className="navbar-gebruiker">{user.naam} ({user.rol})</span>
            <button type="button" className="btn btn-secundair" onClick={() => { logout(); navigate('/login'); }}>Uitloggen</button>
          </>
        ) : (
          <>
            <Link to="/login">Inloggen</Link>
            <Link to="/registreren">Registreren</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
