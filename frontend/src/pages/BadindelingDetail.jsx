import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';

const STATUS_LABEL = { aanwezig: 'Aanwezig', afwezig: 'Afwezig', verplaatst: 'Verplaatst', nieuw: 'Nieuw' };
const STATUS_BADGE = { aanwezig: 'groen', afwezig: 'grijs', verplaatst: 'oranje', nieuw: 'blauw' };

const fmtDatum = (d) => d ? new Date(d).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '-';

function BadindelingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bd, setBd] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const [bevestigVerwijder, setBevestigVerwijder] = useState(false);

  useEffect(() => {
    apiClient.get(`/badindeling/${id}`)
      .then(({ data }) => setBd(data))
      .catch(err => setFout(err.response?.data?.message || 'Kon badindeling niet ophalen'))
      .finally(() => setLaden(false));
  }, [id]);

  const handleVerwijder = async () => {
    try { await apiClient.delete(`/badindeling/${id}`); navigate('/badindeling'); }
    catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); setBevestigVerwijder(false); }
  };

  const updateLeerlingStatus = async (tijdslotIdx, baanIdx, leerlingIdx, status) => {
    const nieuwBd = JSON.parse(JSON.stringify(bd));
    nieuwBd.tijdsloten[tijdslotIdx].banen[baanIdx].leerlingen[leerlingIdx].status = status;
    try {
      const { data } = await apiClient.put(`/badindeling/${id}`, nieuwBd);
      setBd(data);
    } catch (err) { setFout(err.response?.data?.message || 'Bijwerken mislukt'); }
  };

  if (laden) return <p className="melding">Laden...</p>;
  if (!bd) return <p className="melding melding-fout">{fout || 'Niet gevonden'}</p>;

  return (
    <div className="pagina">
      <div className="pagina-header">
        <div>
          <h1>Badindeling</h1>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <span className="badge badge-blauw">{bd.locatie}</span>
            <span style={{ color: 'var(--text-licht)', fontSize: '0.9rem' }}>{fmtDatum(bd.datum)}</span>
          </div>
        </div>
        <div className="knoppenrij">
          <Link to={`/badindeling/${id}/bewerken`} className="btn btn-blauw">Bewerken</Link>
          <button type="button" className="btn btn-gevaar" onClick={() => setBevestigVerwijder(true)}>Verwijderen</button>
        </div>
      </div>

      {fout && <p className="melding melding-fout">{fout}</p>}

      {bevestigVerwijder && (
        <div className="bevestig-overlay">
          <div className="bevestig-kaart">
            <p>Weet je zeker dat je deze badindeling wilt verwijderen?</p>
            <div className="knoppenrij">
              <button type="button" className="btn btn-ghost" onClick={() => setBevestigVerwijder(false)}>Annuleren</button>
              <button type="button" className="btn btn-gevaar" onClick={handleVerwijder}>Verwijderen</button>
            </div>
          </div>
        </div>
      )}

      {bd.afwezig?.length > 0 && (
        <div className="profiel-sectie">
          <h2>Afwezig / oproep</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {bd.afwezig.map((n, i) => <span key={i} className="badge badge-grijs">{n}</span>)}
          </div>
        </div>
      )}

      {bd.tijdsloten?.map((ts, ti) => (
        <div key={ti} className="profiel-sectie">
          <h2>{ts.tijdVan} – {ts.tijdTot}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {ts.banen?.map((baan, bi) => (
              <div key={bi} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, background: 'var(--bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong style={{ color: 'var(--primair)', fontSize: '0.9rem' }}>{baan.naam}</strong>
                  <span className={`badge badge-${baan.type === 'ondiep' ? 'blauw' : 'oranje'}`} style={{ fontSize: '0.72rem' }}>{baan.type}</span>
                </div>
                {baan.vrijwilliger && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 6, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
                    👤 {baan.vrijwilliger}
                  </div>
                )}
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {baan.leerlingen?.map((l, li) => (
                    <li key={li} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, fontSize: '0.88rem' }}>
                      <span>{l.naam}</span>
                      <select value={l.status} onChange={e => updateLeerlingStatus(ti, bi, li, e.target.value)}
                        style={{ fontSize: '0.78rem', padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
                        {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </li>
                  ))}
                  {(!baan.leerlingen || baan.leerlingen.length === 0) && <li style={{ color: 'var(--text-licht)', fontSize: '0.82rem' }}>Geen leerlingen</li>}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}

      {bd.opmerkingen && (
        <div className="profiel-sectie">
          <h2>Opmerkingen</h2>
          <p>{bd.opmerkingen}</p>
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        <Link to="/badindeling" className="btn btn-ghost">← Terug naar overzicht</Link>
      </div>
    </div>
  );
}

export default BadindelingDetail;
