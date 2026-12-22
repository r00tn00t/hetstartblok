import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES, ACTIVITEITEN } from '../utils/rollen';

const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const DAG_KORT = { maandag: 'Ma', dinsdag: 'Di', woensdag: 'Wo', donderdag: 'Do', vrijdag: 'Vr', zaterdag: 'Za', zondag: 'Zo' };

export default function Rooster() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);
  const [locatie, setLocatie] = useState(user.locatie || LOCATIES[0]);
  const [items, setItems] = useState([]);
  const [vrijwilligers, setVrijwilligers] = useState([]);
  const [laden, setLaden] = useState(false);
  const [toonForm, setToonForm] = useState(false);
  const [bewerken, setBewerken] = useState(null);
  const [form, setForm] = useState({ dag: 'maandag', vanTijd: '09:00', totTijd: '10:00', activiteit: '', vrijwilligers: [], maxDeelnemers: 0, notitie: '', actief: true });
  const [opslaan, setOpslaan] = useState(false);
  const [fout, setFout] = useState('');

  const haalData = useCallback(async () => {
    setLaden(true);
    try {
      const [itemsRes, vwRes] = await Promise.all([
        apiClient.get('/rooster', { params: { locatie } }),
        kanBeheren ? apiClient.get(`/aanwezigheid/vrijwilligers/${locatie}`).catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
      ]);
      setItems(itemsRes.data);
      setVrijwilligers(vwRes.data);
    } catch { setFout('Fout bij ophalen rooster'); }
    finally { setLaden(false); }
  }, [locatie, kanBeheren]);

  useEffect(() => { haalData(); }, [haalData]);

  const resetForm = () => setForm({ dag: 'maandag', vanTijd: '09:00', totTijd: '10:00', activiteit: '', vrijwilligers: [], maxDeelnemers: 0, notitie: '', actief: true });

  const slaOp = async (e) => {
    e.preventDefault();
    setOpslaan(true);
    try {
      const payload = { ...form, locatie };
      if (bewerken) await apiClient.put(`/rooster/${bewerken}`, payload);
      else await apiClient.post('/rooster', payload);
      setToonForm(false); setBewerken(null); resetForm();
      await haalData();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij opslaan'); }
    finally { setOpslaan(false); }
  };

  const toggleActief = async (item) => {
    try {
      await apiClient.put(`/rooster/${item._id}`, { actief: !item.actief });
      await haalData();
    } catch { setFout('Fout bij bijwerken'); }
  };

  const verwijder = async (id) => {
    if (!confirm('Verwijderen?')) return;
    try { await apiClient.delete(`/rooster/${id}`); await haalData(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  const startBewerken = (item) => {
    setBewerken(item._id);
    setForm({ dag: item.dag, vanTijd: item.vanTijd, totTijd: item.totTijd, activiteit: item.activiteit, vrijwilligers: item.vrijwilligers?.map(v => v._id || v) || [], maxDeelnemers: item.maxDeelnemers || 0, notitie: item.notitie || '', actief: item.actief });
    setToonForm(true);
  };

  const toggleVrijwilliger = (id) => {
    setForm(f => ({
      ...f,
      vrijwilligers: f.vrijwilligers.includes(id)
        ? f.vrijwilligers.filter(v => v !== id)
        : [...f.vrijwilligers, id],
    }));
  };

  // Groepeer per dag
  const perDag = DAGEN.reduce((acc, dag) => {
    acc[dag] = items.filter(i => i.dag === dag && i.actief);
    return acc;
  }, {});

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>Lesrooster</h1>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
          {user.rol === 'directie' && (
            <select className="invoer" value={locatie} onChange={e => setLocatie(e.target.value)} style={{ width: 160 }}>
              {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          )}
          {kanBeheren && (
            <button className="knop knop-primair" onClick={() => { setToonForm(!toonForm); setBewerken(null); resetForm(); }}>
              {toonForm ? '✕ Annuleren' : '+ Nieuwe les'}
            </button>
          )}
        </div>
      </div>

      {/* Formulier */}
      {toonForm && kanBeheren && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>{bewerken ? 'Les bewerken' : 'Nieuwe les toevoegen'}</h2>
          <form onSubmit={slaOp}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem', marginBottom: '.75rem' }}>
              <div>
                <label className="invoer-label">Dag *</label>
                <select className="invoer" value={form.dag} onChange={e => setForm(f => ({ ...f, dag: e.target.value }))} style={{ width: '100%' }}>
                  {DAGEN.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="invoer-label">Van *</label>
                <input className="invoer" type="time" value={form.vanTijd} onChange={e => setForm(f => ({ ...f, vanTijd: e.target.value }))} required style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Tot *</label>
                <input className="invoer" type="time" value={form.totTijd} onChange={e => setForm(f => ({ ...f, totTijd: e.target.value }))} required style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Activiteit *</label>
                <input className="invoer" list="activiteiten-list" value={form.activiteit} onChange={e => setForm(f => ({ ...f, activiteit: e.target.value }))} required style={{ width: '100%' }} />
                <datalist id="activiteiten-list">
                  {ACTIVITEITEN.map(a => <option key={a} value={a} />)}
                </datalist>
              </div>
              <div>
                <label className="invoer-label">Max. deelnemers</label>
                <input className="invoer" type="number" min={0} value={form.maxDeelnemers} onChange={e => setForm(f => ({ ...f, maxDeelnemers: Number(e.target.value) }))} style={{ width: '100%' }} />
              </div>
            </div>
            {vrijwilligers.length > 0 && (
              <div style={{ marginBottom: '.75rem' }}>
                <label className="invoer-label">Vrijwilligers</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginTop: 4 }}>
                  {vrijwilligers.map(vw => (
                    <label key={vw._id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, border: `1.5px solid ${form.vrijwilligers.includes(vw._id) ? 'var(--accent)' : 'var(--border)'}`, background: form.vrijwilligers.includes(vw._id) ? 'var(--accent-licht)' : 'var(--bg)', cursor: 'pointer', fontSize: 13 }}>
                      <input type="checkbox" checked={form.vrijwilligers.includes(vw._id)} onChange={() => toggleVrijwilliger(vw._id)} style={{ display: 'none' }} />
                      {vw.naam}
                    </label>
                  ))}
                </div>
              </div>
            )}
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Notitie</label>
              <input className="invoer" style={{ width: '100%' }} value={form.notitie} onChange={e => setForm(f => ({ ...f, notitie: e.target.value }))} maxLength={500} />
            </div>
            <button className="knop knop-primair" type="submit" disabled={opslaan}>{opslaan ? 'Bezig…' : 'Opslaan'}</button>
          </form>
        </div>
      )}

      {fout && <div className="melding-fout">{fout}</div>}

      {/* Weekoverzicht */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(120px, 1fr))', gap: '.5rem', minWidth: 700 }}>
          {DAGEN.map(dag => (
            <div key={dag}>
              <div style={{ textAlign: 'center', padding: '6px 0', fontWeight: 700, fontSize: 13, color: 'var(--tekst-zacht)', borderBottom: '2px solid var(--accent)', marginBottom: '0.5rem' }}>
                {DAG_KORT[dag]}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {laden
                  ? <div style={{ height: 60, background: 'var(--bg)', borderRadius: 6 }} />
                  : perDag[dag].length === 0
                    ? <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 11, color: 'var(--border)' }}>—</span></div>
                    : perDag[dag].map(item => (
                      <div key={item._id} style={{ background: 'var(--bg-kaart)', border: '1px solid var(--border)', borderLeft: '3px solid var(--accent)', borderRadius: 6, padding: '7px 9px' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>{item.vanTijd}–{item.totTijd}</div>
                        <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{item.activiteit}</div>
                        {item.vrijwilligers?.length > 0 && (
                          <div style={{ fontSize: 10, color: 'var(--tekst-zacht)', marginTop: 3 }}>
                            {item.vrijwilligers.map(v => v.naam).join(', ')}
                          </div>
                        )}
                        {kanBeheren && (
                          <div style={{ display: 'flex', gap: 4, marginTop: 5 }}>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--primair)', padding: 0 }} onClick={() => startBewerken(item)}>✎</button>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--tekst-zacht)', padding: 0 }} onClick={() => toggleActief(item)}>⊘</button>
                            <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--gevaar)', padding: 0 }} onClick={() => verwijder(item._id)}>✕</button>
                          </div>
                        )}
                      </div>
                    ))
                }
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inactieve lessen */}
      {kanBeheren && items.filter(i => !i.actief).length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <h2>Inactieve lessen</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
            {items.filter(i => !i.actief).map(item => (
              <div key={item._id} className="kaart" style={{ cursor: 'default', opacity: 0.6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13 }}>{item.dag} {item.vanTijd}–{item.totTijd} · {item.activiteit}</span>
                <div style={{ display: 'flex', gap: '.5rem' }}>
                  <button className="knop knop-secondair knop-klein" onClick={() => toggleActief(item)}>Activeer</button>
                  <button className="knop knop-gevaar knop-klein" onClick={() => verwijder(item._id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
