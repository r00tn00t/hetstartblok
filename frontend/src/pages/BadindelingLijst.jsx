import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES } from '../utils/rollen';

const fmtDatum = (d) => d ? new Date(d).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-';

function BadindelingLijst() {
  const { user } = useAuth();
  const [lijst, setLijst] = useState([]);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const [filterLocatie, setFilterLocatie] = useState('');

  useEffect(() => {
    setLaden(true);
    const params = filterLocatie ? { locatie: filterLocatie } : {};
    apiClient.get('/badindeling', { params })
      .then(({ data }) => setLijst(data))
      .catch(err => setFout(err.response?.data?.message || 'Kon badindelingen niet ophalen'))
      .finally(() => setLaden(false));
  }, [filterLocatie]);

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>Badindeling</h1>
        <Link to="/badindeling/nieuw" className="btn btn-primair">Nieuwe badindeling</Link>
      </div>

      {user?.rol === 'directie' && (
        <select value={filterLocatie} onChange={e => setFilterLocatie(e.target.value)} style={{ marginBottom: 16, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
          <option value="">Alle locaties</option>
          {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      )}

      {fout && <p className="melding melding-fout">{fout}</p>}
      {laden ? <p className="melding">Laden...</p> : lijst.length === 0 ? (
        <p className="melding">Nog geen badindelingen. Maak er een aan.</p>
      ) : (
        <div className="tabel-wrap">
          <table className="data-tabel">
            <thead>
              <tr><th>Datum</th><th>Locatie</th><th>Tijdsloten</th><th style={{ width: 100 }}></th></tr>
            </thead>
            <tbody>
              {lijst.map(bd => (
                <tr key={bd._id}>
                  <td><strong>{fmtDatum(bd.datum)}</strong></td>
                  <td><span className="badge badge-blauw">{bd.locatie}</span></td>
                  <td>{bd.tijdsloten?.length || 0} tijdslot{bd.tijdsloten?.length !== 1 ? 'en' : ''}</td>
                  <td><Link to={`/badindeling/${bd._id}`} className="btn btn-ghost btn-klein">Bekijken</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default BadindelingLijst;
