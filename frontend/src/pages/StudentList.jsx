import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { magAanmaken, LOCATIES, ACTIVITEITEN } from '../utils/rollen';

function StudentList() {
  const [studenten, setStudenten] = useState([]);
  const [zoekterm, setZoekterm] = useState('');
  const [filterLocatie, setFilterLocatie] = useState('');
  const [filterActiviteit, setFilterActiviteit] = useState('');
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const timeout = setTimeout(async () => {
      setLaden(true); setFout('');
      try {
        const params = {};
        if (zoekterm) params.search = zoekterm;
        if (filterLocatie) params.locatie = filterLocatie;
        if (filterActiviteit) params.activiteit = filterActiviteit;
        const { data } = await apiClient.get('/students', { params });
        setStudenten(data);
      } catch (err) { setFout(err.response?.data?.message || 'Kon leerlingen niet ophalen'); }
      finally { setLaden(false); }
    }, 300);
    return () => clearTimeout(timeout);
  }, [zoekterm, filterLocatie, filterActiviteit]);

  const behaaldPct = (zk) => {
    if (!zk?.length) return null;
    return Math.round(zk.filter(i => i.status === 'behaald').length / zk.length * 100);
  };

  const isCoord = user?.rol === 'coordinator';

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>Leerlingen</h1>
        <div className="knoppenrij">
          {magAanmaken(user?.rol) && <Link to="/leerlingen/nieuw" className="btn btn-primair">Nieuwe leerling</Link>}
          {magAanmaken(user?.rol) && <Link to="/import" className="btn btn-ghost">Importeren</Link>}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <label htmlFor="zoek-leerling" className="sr-only">Zoek leerling op naam</label>
        <input id="zoek-leerling" type="search" placeholder="Zoek op naam..." value={zoekterm} onChange={e => setZoekterm(e.target.value)} className="zoekveld" style={{ flex: '2 1 180px', marginBottom: 0 }} />
        {!isCoord && (
          <select value={filterLocatie} onChange={e => setFilterLocatie(e.target.value)} style={{ flex: '1 1 140px', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
            <option value="">Alle locaties</option>
            {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        )}
        <select value={filterActiviteit} onChange={e => setFilterActiviteit(e.target.value)} style={{ flex: '1 1 160px', padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
          <option value="">Alle activiteiten</option>
          {ACTIVITEITEN.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {(filterLocatie || filterActiviteit || zoekterm) && (
          <button type="button" className="btn btn-ghost" onClick={() => { setZoekterm(''); setFilterLocatie(''); setFilterActiviteit(''); }}>Wis filters</button>
        )}
      </div>

      {fout && <p className="melding melding-fout">{fout}</p>}
      {laden ? <p className="melding">Laden...</p> : studenten.length === 0 ? (
        <p className="melding">Geen leerlingen gevonden</p>
      ) : (
        <>
          <p style={{ color: 'var(--text-licht)', fontSize: '0.88rem', marginBottom: 12 }}>{studenten.length} leerling{studenten.length !== 1 ? 'en' : ''}</p>
          <ul className="kaart-lijst">
            {studenten.map(s => {
              const pct = behaaldPct(s.zwemkaart);
              return (
                <li key={s._id} className="kaart">
                  <Link to={`/leerlingen/${s._id}`}>
                    <h2>{s.naam}</h2>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 6 }}>
                      {s.locatie && <span className="badge badge-blauw">{s.locatie}</span>}
                      {s.activiteit && <span className="badge badge-oranje">{s.activiteit}</span>}
                    </div>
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
        </>
      )}
    </div>
  );
}

export default StudentList;
