import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES } from '../utils/rollen';

const STATUS_KLEUR = {
  true: { bg: '#d1fae5', tekst: '#065f46', label: 'Aanwezig' },
  false: { bg: '#fee2e2', tekst: '#991b1b', label: 'Afwezig' },
};

export default function Aanwezigheid() {
  const { user } = useAuth();
  const isCoordinator = ['coordinator', 'directie'].includes(user.rol);

  const vandaag = new Date().toISOString().slice(0, 10);
  const [datum, setDatum] = useState(vandaag);
  const [locatie, setLocatie] = useState(user.locatie || '');
  const [records, setRecords] = useState([]);
  const [vrijwilligers, setVrijwilligers] = useState([]);
  const [laden, setLaden] = useState(false);
  const [opslaan, setOpslaan] = useState({});
  const [fout, setFout] = useState('');

  const haalData = useCallback(async () => {
    setLaden(true);
    setFout('');
    try {
      const params = { datum };
      if (locatie) params.locatie = locatie;
      const [recRes] = await Promise.all([
        apiClient.get('/aanwezigheid', { params }),
      ]);
      setRecords(recRes.data);

      if (isCoordinator && locatie) {
        const vwRes = await apiClient.get(`/aanwezigheid/vrijwilligers/${locatie}`);
        setVrijwilligers(vwRes.data);
      }
    } catch {
      setFout('Fout bij ophalen aanwezigheid');
    } finally {
      setLaden(false);
    }
  }, [datum, locatie, isCoordinator]);

  useEffect(() => { haalData(); }, [haalData]);

  const markeer = async (gebruikerId, aanwezig) => {
    setOpslaan(o => ({ ...o, [gebruikerId]: true }));
    try {
      await apiClient.post('/aanwezigheid', {
        sessiedatum: datum,
        locatie: locatie || user.locatie,
        gebruikerId,
        aanwezig,
      });
      await haalData();
    } catch {
      setFout('Fout bij opslaan');
    } finally {
      setOpslaan(o => ({ ...o, [gebruikerId]: false }));
    }
  };

  const recordVoor = (gebruikerId) =>
    records.find(r => r.gebruiker?._id === gebruikerId || r.gebruiker === gebruikerId);

  // Voor vrijwilliger: eigen aanwezigheid
  if (user.rol === 'vrijwilliger') {
    const eigenRecord = records[0];
    return (
      <div className="pagina">
        <h1>Mijn aanwezigheid</h1>
        <div className="kaart" style={{ maxWidth: 480 }}>
          <div style={{ marginBottom: '1rem' }}>
            <label className="invoer-label">Datum</label>
            <input className="invoer" type="date" value={datum} onChange={e => setDatum(e.target.value)} max={vandaag} />
          </div>
          {laden ? <p className="tekst-klein">Laden…</p> : (
            <div>
              <div style={{ marginBottom: '1rem', padding: '1rem', borderRadius: 8, background: 'var(--bg)', border: '1px solid var(--rand)' }}>
                <div className="tekst-klein" style={{ marginBottom: '.5rem' }}>Status op {datum}</div>
                {eigenRecord ? (
                  <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600, background: STATUS_KLEUR[eigenRecord.aanwezig].bg, color: STATUS_KLEUR[eigenRecord.aanwezig].tekst }}>
                    {STATUS_KLEUR[eigenRecord.aanwezig].label}
                  </span>
                ) : <span style={{ color: 'var(--tekst-zacht)', fontSize: 13 }}>Nog niet geregistreerd</span>}
              </div>
              <div style={{ display: 'flex', gap: '.75rem' }}>
                <button className="knop knop-primair" onClick={() => markeer(user._id, true)} disabled={opslaan[user._id]}>
                  Aanwezig
                </button>
                <button className="knop knop-gevaar" onClick={() => markeer(user._id, false)} disabled={opslaan[user._id]}>
                  Afwezig
                </button>
              </div>
            </div>
          )}
          {fout && <p style={{ color: 'var(--gevaar)', marginTop: '.5rem', fontSize: 13 }}>{fout}</p>}
        </div>
      </div>
    );
  }

  // Coordinator / directie: overzicht per sessie
  const locatieOpties = user.rol === 'directie'
    ? ['Pijnacker', 'Rotterdam', 'Zoetermeer', 'Delft', 'Naaldwijk', 'Poortugaal', 'Schiedam', 'Vlaardingen']
    : [user.locatie];

  const aantalAanwezig = records.filter(r => r.aanwezig).length;

  return (
    <div className="pagina">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>Aanwezigheid</h1>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
          <input className="invoer" type="date" value={datum} onChange={e => setDatum(e.target.value)} max={vandaag} style={{ width: 160 }} />
          {user.rol === 'directie' && (
            <select className="invoer" value={locatie} onChange={e => setLocatie(e.target.value)} style={{ width: 160 }}>
              <option value="">Alle locaties</option>
              {locatieOpties.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          )}
        </div>
      </div>

      {records.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Aanwezig', waarde: aantalAanwezig, kleur: '#10b981' },
            { label: 'Afwezig', waarde: records.length - aantalAanwezig, kleur: '#ef4444' },
            { label: 'Totaal', waarde: records.length, kleur: 'var(--blauw)' },
          ].map(stat => (
            <div key={stat.label} className="kaart" style={{ flex: '1 0 100px', textAlign: 'center', borderTop: `3px solid ${stat.kleur}`, padding: '1rem' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: stat.kleur }}>{stat.waarde}</div>
              <div className="tekst-klein">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {laden ? <p className="tekst-klein">Laden…</p> : (
        <>
          {vrijwilligers.length > 0 && (
            <div className="kaart" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Vrijwilligers &amp; coördinatoren — {locatie}</h2>
              <table className="tabel">
                <thead>
                  <tr>
                    <th>Naam</th>
                    <th>Rol</th>
                    <th>Status</th>
                    <th>Acties</th>
                  </tr>
                </thead>
                <tbody>
                  {vrijwilligers.map(vw => {
                    const rec = recordVoor(vw._id);
                    return (
                      <tr key={vw._id}>
                        <td>{vw.naam}</td>
                        <td className="tekst-klein" style={{ textTransform: 'capitalize' }}>{vw.rol}</td>
                        <td>
                          {rec ? (
                            <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: STATUS_KLEUR[rec.aanwezig].bg, color: STATUS_KLEUR[rec.aanwezig].tekst }}>
                              {STATUS_KLEUR[rec.aanwezig].label}
                            </span>
                          ) : <span className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>—</span>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '.5rem' }}>
                            <button className="knop knop-primair" style={{ padding: '4px 12px', fontSize: 12 }} onClick={() => markeer(vw._id, true)} disabled={opslaan[vw._id]}>✓</button>
                            <button className="knop knop-gevaar" style={{ padding: '4px 12px', fontSize: 12 }} onClick={() => markeer(vw._id, false)} disabled={opslaan[vw._id]}>✗</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {records.length > 0 && vrijwilligers.length === 0 && (
            <div className="kaart">
              <h2 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Registraties</h2>
              <table className="tabel">
                <thead>
                  <tr>
                    <th>Naam</th>
                    <th>Locatie</th>
                    <th>Status</th>
                    <th>Gemarkeerd door</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r._id}>
                      <td>{r.gebruiker?.naam}</td>
                      <td>{r.locatie}</td>
                      <td>
                        <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: STATUS_KLEUR[r.aanwezig].bg, color: STATUS_KLEUR[r.aanwezig].tekst }}>
                          {STATUS_KLEUR[r.aanwezig].label}
                        </span>
                      </td>
                      <td className="tekst-klein">{r.gemarkeerdDoor?.naam || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {records.length === 0 && vrijwilligers.length === 0 && (
            <p className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>
              {locatie ? `Geen aanwezigheidsregistraties voor ${datum}${locatie ? ` in ${locatie}` : ''}.` : 'Selecteer een locatie om te beginnen.'}
            </p>
          )}
        </>
      )}
      {fout && <p style={{ color: 'var(--gevaar)', fontSize: 13 }}>{fout}</p>}
    </div>
  );
}
