import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { magAanmaken } from '../utils/rollen';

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

  const behaaldPct = (zk) => {
    if (!zk?.length) return null;
    return Math.round(zk.filter(i => i.status === 'behaald').length / zk.length * 100);
  };

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>Leerlingen</h1>
        {magAanmaken(user?.rol) && (
          <Link to="/leerlingen/nieuw" className="btn btn-primair">Nieuwe leerling</Link>
        )}
      </div>
      <input type="search" placeholder="Zoek op naam..." value={zoekterm} onChange={e => setZoekterm(e.target.value)} className="zoekveld" />
      {fout && <p className="melding melding-fout">{fout}</p>}
      {laden ? <p className="melding">Laden...</p> : studenten.length === 0 ? (
        <p className="melding">Geen leerlingen gevonden</p>
      ) : (
        <ul className="kaart-lijst">
          {studenten.map(s => {
            const pct = behaaldPct(s.zwemkaart);
            return (
              <li key={s._id} className="kaart">
                <Link to={`/leerlingen/${s._id}`}>
                  <h2>{s.naam}</h2>
                  {s.locatie && <p><span className="badge badge-blauw">{s.locatie}</span></p>}
                  {s.activiteit && <p><span className="badge badge-oranje">{s.activiteit}</span></p>}
                  <p>{s.beperking || 'Geen beperking opgegeven'}</p>
                  {pct !== null && (
                    <>
                      <p className="kaart-pct">{pct}% behaald</p>
                      <div className="pct-balk"><div className="pct-balk-vulling" style={{ width: `${pct}%` }} /></div>
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default StudentList;
