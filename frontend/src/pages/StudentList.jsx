import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

function StudentList() {
  const [studenten, setStudenten] = useState([]);
  const [zoekterm, setZoekterm] = useState('');
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLaden(true); setFout('');
      try {
        const { data } = await apiClient.get('/students', { params: zoekterm ? { search: zoekterm } : {} });
        setStudenten(data);
      } catch (err) { setFout(err.response?.data?.message || 'Kon leerlingen niet ophalen'); }
      finally { setLaden(false); }
    }, 300);
    return () => clearTimeout(timeout);
  }, [zoekterm]);

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>Leerlingen</h1>
        {(user?.rol === 'hoofdtrainer' || user?.rol === 'coordinator') && (
          <Link to="/leerlingen/nieuw" className="btn btn-primair">Nieuwe leerling</Link>
        )}
      </div>
      <input type="search" placeholder="Zoek op naam..." value={zoekterm} onChange={e => setZoekterm(e.target.value)} className="zoekveld" />
      {fout && <p className="melding melding-fout">{fout}</p>}
      {laden ? <p className="melding">Laden...</p> : studenten.length === 0 ? <p className="melding">Geen leerlingen gevonden</p> : (
        <ul className="kaart-lijst">
          {studenten.map(s => (
            <li key={s._id} className="kaart">
              <Link to={`/leerlingen/${s._id}`}>
                <h2>{s.naam}</h2>
                <p>Niveau: {s.niveau || 'Onbekend'}</p>
                <p>Beperking: {s.beperking || '-'}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default StudentList;
