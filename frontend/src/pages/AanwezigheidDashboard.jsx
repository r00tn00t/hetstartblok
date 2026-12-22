import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES } from '../utils/rollen';

const DREMPEL_ORANJE = 14; // dagen
const DREMPEL_ROOD = 28;   // dagen

function urgentieKleur(dagen) {
  if (dagen === null) return { bg: '#fee2e2', tekst: '#991b1b', label: 'Nooit gezien' };
  if (dagen >= DREMPEL_ROOD) return { bg: '#fee2e2', tekst: '#991b1b', label: `${dagen}d geleden` };
  if (dagen >= DREMPEL_ORANJE) return { bg: '#fff4ec', tekst: '#c05200', label: `${dagen}d geleden` };
  return { bg: '#d1fae5', tekst: '#065f46', label: `${dagen}d geleden` };
}

export default function AanwezigheidDashboard() {
  const { user } = useAuth();
  const [locatie, setLocatie] = useState(user.locatie || LOCATIES[0]);
  const [data, setData] = useState([]);
  const [sessieData, setSessieData] = useState([]);
  const [laden, setLaden] = useState(false);
  const [fout, setFout] = useState('');
  const [filter, setFilter] = useState('alle'); // alle | zorg | ok

  const haalData = useCallback(async () => {
    setLaden(true); setFout('');
    try {
      const [dashRes, sessieRes] = await Promise.all([
        apiClient.get('/leerling-aanwezigheid/dashboard', { params: { locatie } }),
        apiClient.get('/leerling-aanwezigheid/sessies', { params: { locatie } }).catch(() => ({ data: [] })),
      ]);
      setData(dashRes.data);
      setSessieData(sessieRes.data || []);
    } catch {
      setFout('Fout bij ophalen dashboard');
    } finally { setLaden(false); }
  }, [locatie]);

  useEffect(() => { haalData(); }, [haalData]);

  const gefilterd = data.filter(r => {
    if (filter === 'zorg') return r.dagenGeleden === null || r.dagenGeleden >= DREMPEL_ORANJE;
    if (filter === 'ok') return r.dagenGeleden !== null && r.dagenGeleden < DREMPEL_ORANJE;
    return true;
  });

  const aantalRood = data.filter(r => r.dagenGeleden === null || r.dagenGeleden >= DREMPEL_ROOD).length;
  const aantalOranje = data.filter(r => r.dagenGeleden !== null && r.dagenGeleden >= DREMPEL_ORANJE && r.dagenGeleden < DREMPEL_ROOD).length;
  const aantalOk = data.filter(r => r.dagenGeleden !== null && r.dagenGeleden < DREMPEL_ORANJE).length;

  const recenteSessies = sessieData.slice(0, 6);

  return (
    <div className="pagina-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Aanwezigheid dashboard</h1>
          <p className="tekst-klein" style={{ marginTop: 4 }}>Overzicht per locatie — welke leerling is lang niet geweest</p>
        </div>
        <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {user.rol === 'directie' && (
            <select
              className="invoerveld"
              style={{ width: 160 }}
              value={locatie}
              onChange={e => setLocatie(e.target.value)}
            >
              {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          )}
          <Link to="/aanwezigheid" className="knop knop-primair" style={{ textDecoration: 'none' }}>
            Aanwezigheid registreren
          </Link>
        </div>
      </div>

      {/* Stat-tegels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {[
          { label: 'Niet gezien (28d+)', waarde: aantalRood, kleur: '#ef4444', icon: '🔴' },
          { label: 'Aandacht (14–28d)', waarde: aantalOranje, kleur: '#ff7300', icon: '🟠' },
          { label: 'Regelmatig', waarde: aantalOk, kleur: '#10b981', icon: '🟢' },
          { label: 'Totaal leerlingen', waarde: data.length, kleur: 'var(--primair)', icon: '👶' },
        ].map(s => (
          <div key={s.label} className="kaart" style={{ cursor: 'default', borderTop: `4px solid ${s.kleur}`, padding: '1rem 1.25rem' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.kleur, lineHeight: 1 }}>{s.waarde}</div>
            <div className="tekst-klein" style={{ marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recente sessies */}
      {recenteSessies.length > 0 && (
        <div className="kaart" style={{ marginBottom: '1.75rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Recente sessies — {locatie}</h2>
          <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
            {recenteSessies.map((s, i) => (
              <div key={i} style={{
                padding: '8px 14px', borderRadius: 8,
                background: 'var(--accent-licht)', border: '1px solid var(--accent)',
                fontSize: 13, fontWeight: 600,
              }}>
                <div style={{ color: 'var(--accent)' }}>{s._id?.datum}</div>
                <div className="tekst-klein" style={{ marginTop: 2 }}>
                  {s.aanwezig}/{s.totaal} aanwezig
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '1.25rem', borderRadius: 8, overflow: 'hidden', border: '1.5px solid var(--border)', width: 'fit-content' }}>
        {[
          { id: 'alle', label: `Alle (${data.length})` },
          { id: 'zorg', label: `Aandacht (${aantalRood + aantalOranje})` },
          { id: 'ok', label: `Regelmatig (${aantalOk})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            style={{
              padding: '7px 16px', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
              background: filter === tab.id ? 'var(--accent)' : 'var(--bg-kaart)',
              color: filter === tab.id ? '#fff' : 'var(--tekst-zacht)',
              transition: 'background .15s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {fout && <div className="melding-fout">{fout}</div>}

      {/* Leerlingenlijst */}
      {laden ? (
        <p className="tekst-klein">Laden…</p>
      ) : gefilterd.length === 0 ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2.5rem', cursor: 'default' }}>
          <p style={{ color: 'var(--tekst-zacht)', margin: 0 }}>
            {data.length === 0
              ? `Nog geen aanwezigheidsregistraties voor ${locatie}.`
              : 'Geen leerlingen in deze categorie.'}
          </p>
        </div>
      ) : (
        <div className="kaart" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="tabel">
              <thead>
                <tr>
                  <th>Leerling</th>
                  <th>Laatste aanwezigheid</th>
                  <th>Sessies</th>
                  <th>% aanwezig</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {gefilterd.map(r => {
                  const kleur = urgentieKleur(r.dagenGeleden);
                  const pct = r.totaalSessies > 0 ? Math.round((r.totaalAanwezig / r.totaalSessies) * 100) : 0;
                  return (
                    <tr key={r.leerling?._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.leerling?.naam}</div>
                        {r.leerling?.locatie && (
                          <div className="tekst-klein">{r.leerling.locatie}</div>
                        )}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block', padding: '3px 10px', borderRadius: 20,
                          fontSize: 12, fontWeight: 700,
                          background: kleur.bg, color: kleur.tekst,
                        }}>
                          {r.laastAanwezig
                            ? new Date(r.laastAanwezig).toLocaleDateString('nl-NL')
                            : '—'} · {kleur.label}
                        </span>
                      </td>
                      <td className="tekst-klein">{r.totaalAanwezig}/{r.totaalSessies}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 72, height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: pct >= 80 ? '#10b981' : pct >= 50 ? 'var(--accent)' : '#ef4444', borderRadius: 3 }} />
                          </div>
                          <span className="tekst-klein" style={{ fontWeight: 700 }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <Link
                          to={`/leerlingen/${r.leerling?._id}`}
                          className="knop knop-secondair knop-klein"
                          style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
                        >
                          Profiel →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
