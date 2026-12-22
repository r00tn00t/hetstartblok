import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

const TYPE_KLEUR = {
  les: { bg: '#dbeafe', tekst: '#1d4ed8' },
  activiteit: { bg: '#d1fae5', tekst: '#065f46' },
  vergadering: { bg: '#fef9c3', tekst: '#a16207' },
  training: { bg: '#ede9fe', tekst: '#5b21b6' },
  vrij: { bg: '#fee2e2', tekst: '#991b1b' },
  overig: { bg: '#f3f4f6', tekst: '#374151' },
};

const TYPE_LABEL = { les: 'Les', activiteit: 'Activiteit', vergadering: 'Vergadering', training: 'Training', vrij: 'Vrij', overig: 'Overig' };
const MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

function dagLabel(datum) {
  const d = new Date(datum);
  return `${d.getDate()} ${MAANDEN[d.getMonth()]} ${d.getFullYear()}`;
}

export default function Agenda() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);
  const vandaag = new Date().toISOString().slice(0, 10);
  const eersteDagMaand = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  const [van, setVan] = useState(eersteDagMaand);
  const [tot, setTot] = useState('');
  const [items, setItems] = useState([]);
  const [laden, setLaden] = useState(false);
  const [toonForm, setToonForm] = useState(false);
  const [bewerken, setBewerken] = useState(null);
  const [bevestigVerwijder, setBevestigVerwijder] = useState(null);
  const [form, setForm] = useState({ titel: '', datum: vandaag, eindDatum: '', vanTijd: '', totTijd: '', locatie: '', beschrijving: '', type: 'overig', zichtbaarVoor: 'iedereen' });
  const [opslaan, setOpslaan] = useState(false);
  const [fout, setFout] = useState('');

  const haalItems = useCallback(async () => {
    setLaden(true);
    try {
      const { data } = await apiClient.get('/agenda', { params: { van, ...(tot ? { tot } : {}) } });
      setItems(data);
    } catch { setFout('Fout bij ophalen agenda'); }
    finally { setLaden(false); }
  }, [van, tot]);

  useEffect(() => { haalItems(); }, [haalItems]);

  const resetForm = () => setForm({ titel: '', datum: vandaag, eindDatum: '', vanTijd: '', totTijd: '', locatie: '', beschrijving: '', type: 'overig', zichtbaarVoor: 'iedereen' });

  const slaOp = async (e) => {
    e.preventDefault();
    setOpslaan(true);
    try {
      if (bewerken) await apiClient.put(`/agenda/${bewerken}`, form);
      else await apiClient.post('/agenda', form);
      setToonForm(false); setBewerken(null); resetForm();
      await haalItems();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij opslaan'); }
    finally { setOpslaan(false); }
  };

  const verwijder = async (id) => {
    try { await apiClient.delete(`/agenda/${id}`); setBevestigVerwijder(null); await haalItems(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  const startBewerken = (item) => {
    setBewerken(item._id);
    setForm({ titel: item.titel, datum: item.datum?.slice(0, 10), eindDatum: item.eindDatum?.slice(0, 10) || '', vanTijd: item.vanTijd || '', totTijd: item.totTijd || '', locatie: item.locatie || '', beschrijving: item.beschrijving || '', type: item.type, zichtbaarVoor: item.zichtbaarVoor });
    setToonForm(true);
  };

  // Groepeer per datum
  const groepen = items.reduce((acc, item) => {
    const key = item.datum?.slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>Agenda</h1>
        <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
            <input className="invoer" type="date" value={van} onChange={e => setVan(e.target.value)} style={{ width: 150 }} />
            <span className="tekst-klein">t/m</span>
            <input className="invoer" type="date" value={tot} onChange={e => setTot(e.target.value)} style={{ width: 150 }} />
          </div>
          {kanBeheren && (
            <button className="knop knop-primair" onClick={() => { setToonForm(!toonForm); setBewerken(null); resetForm(); }}>
              {toonForm ? '✕ Annuleren' : '+ Nieuw item'}
            </button>
          )}
        </div>
      </div>

      {/* Formulier */}
      {toonForm && kanBeheren && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>{bewerken ? 'Bewerken' : 'Nieuw agenda-item'}</h2>
          <form onSubmit={slaOp}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '.75rem', marginBottom: '.75rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="invoer-label">Titel *</label>
                <input className="invoer" style={{ width: '100%' }} value={form.titel} onChange={e => setForm(f => ({ ...f, titel: e.target.value }))} required maxLength={120} />
              </div>
              <div>
                <label className="invoer-label">Datum *</label>
                <input className="invoer" type="date" value={form.datum} onChange={e => setForm(f => ({ ...f, datum: e.target.value }))} required style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Einddatum</label>
                <input className="invoer" type="date" value={form.eindDatum} onChange={e => setForm(f => ({ ...f, eindDatum: e.target.value }))} style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Van tijd</label>
                <input className="invoer" type="time" value={form.vanTijd} onChange={e => setForm(f => ({ ...f, vanTijd: e.target.value }))} style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Tot tijd</label>
                <input className="invoer" type="time" value={form.totTijd} onChange={e => setForm(f => ({ ...f, totTijd: e.target.value }))} style={{ width: '100%' }} />
              </div>
              <div>
                <label className="invoer-label">Type</label>
                <select className="invoer" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={{ width: '100%' }}>
                  {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="invoer-label">Zichtbaar voor</label>
                <select className="invoer" value={form.zichtbaarVoor} onChange={e => setForm(f => ({ ...f, zichtbaarVoor: e.target.value }))} style={{ width: '100%' }}>
                  <option value="iedereen">Iedereen</option>
                  <option value="vrijwilliger">Vrijwilliger+</option>
                  <option value="coordinator">Coördinator+</option>
                  <option value="directie">Directie</option>
                </select>
              </div>
              <div>
                <label className="invoer-label">Locatie</label>
                <input className="invoer" value={form.locatie} onChange={e => setForm(f => ({ ...f, locatie: e.target.value }))} style={{ width: '100%' }} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="invoer-label">Beschrijving</label>
                <textarea className="invoer" style={{ width: '100%', minHeight: 72, resize: 'vertical' }} value={form.beschrijving} onChange={e => setForm(f => ({ ...f, beschrijving: e.target.value }))} maxLength={2000} />
              </div>
            </div>
            <button className="knop knop-primair" type="submit" disabled={opslaan}>{opslaan ? 'Bezig…' : 'Opslaan'}</button>
          </form>
        </div>
      )}

      {fout && <div className="melding-fout">{fout}</div>}
      {laden && <p className="tekst-klein">Laden…</p>}

      {/* Timeline */}
      {!laden && Object.keys(groepen).length === 0 ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2.5rem', cursor: 'default' }}>
          <div style={{ fontSize: 48, marginBottom: '.5rem' }}>📅</div>
          <p style={{ color: 'var(--tekst-zacht)', margin: 0 }}>Geen agenda-items in deze periode.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {Object.entries(groepen).sort(([a], [b]) => a.localeCompare(b)).map(([datum, dagItems]) => {
            const isVandaag = datum === vandaag;
            return (
              <div key={datum}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ padding: '4px 12px', borderRadius: 20, fontWeight: 700, fontSize: 13, background: isVandaag ? 'var(--accent)' : 'var(--bg)', color: isVandaag ? '#fff' : 'var(--tekst-zacht)', border: isVandaag ? 'none' : '1px solid var(--border)' }}>
                    {isVandaag ? 'Vandaag' : dagLabel(datum)}
                  </div>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {dagItems.map(item => {
                    const kleur = TYPE_KLEUR[item.type] || TYPE_KLEUR.overig;
                    return (
                      <div key={item._id} className="kaart" style={{ cursor: 'default', borderLeft: `4px solid ${kleur.tekst}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                              <span style={{ fontWeight: 700 }}>{item.titel}</span>
                              <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: kleur.bg, color: kleur.tekst }}>{TYPE_LABEL[item.type]}</span>
                              {item.zichtbaarVoor !== 'iedereen' && (
                                <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, background: 'var(--bg)', color: 'var(--tekst-zacht)', border: '1px solid var(--border)' }}>
                                  {item.zichtbaarVoor}
                                </span>
                              )}
                            </div>
                            <div className="tekst-klein">
                              {item.vanTijd && `${item.vanTijd}${item.totTijd ? ` – ${item.totTijd}` : ''} · `}
                              {item.locatie && `${item.locatie} · `}
                              {item.beschrijving}
                            </div>
                          </div>
                          {kanBeheren && (
                            <div style={{ display: 'flex', gap: '.5rem' }}>
                              <button className="knop knop-secondair knop-klein" aria-label="Bewerken" onClick={() => startBewerken(item)}>✎</button>
                              {bevestigVerwijder === item._id ? (
                                <>
                                  <button className="knop knop-gevaar knop-klein" onClick={() => verwijder(item._id)}>Ja</button>
                                  <button className="knop knop-secondair knop-klein" onClick={() => setBevestigVerwijder(null)}>Nee</button>
                                </>
                              ) : (
                                <button className="knop knop-gevaar knop-klein" aria-label="Verwijderen" onClick={() => setBevestigVerwijder(item._id)}>✕</button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
