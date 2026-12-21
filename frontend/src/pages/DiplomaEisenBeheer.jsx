import { useState, useEffect } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { ACTIVITEITEN } from '../utils/rollen';

const DIPLOMA_NAMEN = [
  'Zwemstarter 1', 'Zwemstarter 2', 'Zwemstarter 3',
  'Zwemprestatie 1', 'Zwemprestatie 2', 'Zwemprestatie 3',
  'ABC-Survival A', 'ABC-Survival B', 'ABC-Survival C',
  'Zwemvaardig 1', 'Zwemvaardig 2', 'Zwemvaardig 3',
  'Zwemsurvival 1', 'Zwemsurvival 2', 'Zwemsurvival 3',
  'Overig',
];

const leegForm = { diplomaNaam: '', lijn: 'Zwemstarter 1', omschrijving: '', activiteiten: [], onderdelen: [] };

export default function DiplomaEisenBeheer() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);
  const [eisen, setEisen] = useState([]);
  const [open, setOpen] = useState(null);
  const [toonForm, setToonForm] = useState(false);
  const [bewerken, setBewerken] = useState(null);
  const [form, setForm] = useState(leegForm);
  const [nieuweEis, setNieuweEis] = useState({ tekst: '', categorie: '', verplicht: true });
  const [opslaan, setOpslaan] = useState(false);
  const [fout, setFout] = useState('');

  const haal = async () => {
    try { const { data } = await apiClient.get('/diploma/eisen'); setEisen(data); }
    catch { setFout('Fout bij ophalen'); }
  };

  useEffect(() => { haal(); }, []);

  const toggleActiviteit = (a) =>
    setForm(f => ({
      ...f,
      activiteiten: f.activiteiten.includes(a)
        ? f.activiteiten.filter(x => x !== a)
        : [...f.activiteiten, a],
    }));

  const voegOnderdeelToe = () => {
    if (!nieuweEis.tekst.trim()) return;
    setForm(f => ({ ...f, onderdelen: [...f.onderdelen, { ...nieuweEis, tekst: nieuweEis.tekst.trim() }] }));
    setNieuweEis({ tekst: '', categorie: '', verplicht: true });
  };

  const verwijderOnderdeel = (i) =>
    setForm(f => ({ ...f, onderdelen: f.onderdelen.filter((_, idx) => idx !== i) }));

  const slaOp = async (e) => {
    e.preventDefault();
    setOpslaan(true);
    try {
      if (bewerken) await apiClient.put(`/diploma/eisen/${bewerken}`, form);
      else await apiClient.post('/diploma/eisen', form);
      setToonForm(false); setBewerken(null); setForm(leegForm);
      await haal();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij opslaan'); }
    finally { setOpslaan(false); }
  };

  const startBewerken = (eis) => {
    setBewerken(eis._id);
    setForm({ diplomaNaam: eis.diplomaNaam, lijn: eis.lijn, omschrijving: eis.omschrijving || '', activiteiten: eis.activiteiten || [], onderdelen: eis.onderdelen.map(o => ({ tekst: o.tekst, categorie: o.categorie || '', verplicht: o.verplicht })) });
    setToonForm(true);
  };

  const verwijder = async (id) => {
    if (!confirm('Verwijderen?')) return;
    try { await apiClient.delete(`/diploma/eisen/${id}`); await haal(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Diploma-eisen beheren</h1>
          <p className="tekst-klein" style={{ marginTop: 4 }}>ENVOZ-eisen per diploma · zichtbaar op leerlingprofielen</p>
        </div>
        {kanBeheren && (
          <button className="knop knop-primair" onClick={() => { setToonForm(!toonForm); setBewerken(null); setForm(leegForm); }}>
            {toonForm ? '✕ Annuleren' : '+ Nieuw diploma'}
          </button>
        )}
      </div>

      {/* Formulier */}
      {toonForm && kanBeheren && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>{bewerken ? 'Bewerken' : 'Nieuw diploma'}</h2>
          <form onSubmit={slaOp}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '.75rem', marginBottom: '.75rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="invoer-label">Naam (intern) *</label>
                <input className="invoer" style={{ width: '100%' }} value={form.diplomaNaam} onChange={e => setForm(f => ({ ...f, diplomaNaam: e.target.value }))} required placeholder="bijv. Zwemstarter 1 — groep A" />
              </div>
              <div>
                <label className="invoer-label">ENVOZ diplomalijn *</label>
                <select className="invoer" style={{ width: '100%' }} value={form.lijn} onChange={e => setForm(f => ({ ...f, lijn: e.target.value }))}>
                  {DIPLOMA_NAMEN.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="invoer-label">Omschrijving</label>
                <input className="invoer" style={{ width: '100%' }} value={form.omschrijving} onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))} maxLength={300} />
              </div>
            </div>

            {/* Activiteiten */}
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Van toepassing op groepjes</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginTop: 4 }}>
                {ACTIVITEITEN.map(a => (
                  <label key={a} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, border: `1.5px solid ${form.activiteiten.includes(a) ? 'var(--accent)' : 'var(--border)'}`, background: form.activiteiten.includes(a) ? 'var(--accent-licht)' : 'var(--bg)', cursor: 'pointer', fontSize: 13 }}>
                    <input type="checkbox" checked={form.activiteiten.includes(a)} onChange={() => toggleActiviteit(a)} style={{ display: 'none' }} />
                    {a}
                  </label>
                ))}
              </div>
            </div>

            {/* Onderdelen */}
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Diploma-eisen (onderdelen)</label>
              {form.onderdelen.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: '.5rem', marginTop: 4 }}>
                  {form.onderdelen.map((o, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--bg)', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}>
                      <span style={{ flex: 1 }}>{o.tekst}</span>
                      {o.categorie && <span style={{ fontSize: 11, color: 'var(--tekst-zacht)', background: 'var(--border)', padding: '1px 6px', borderRadius: 10 }}>{o.categorie}</span>}
                      {!o.verplicht && <span style={{ fontSize: 11, color: 'var(--accent)' }}>optioneel</span>}
                      <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gevaar)', fontSize: 14, padding: 0 }} onClick={() => verwijderOnderdeel(i)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <input className="invoer" style={{ flex: '2 1 200px' }} placeholder="Omschrijving eis…" value={nieuweEis.tekst} onChange={e => setNieuweEis(n => ({ ...n, tekst: e.target.value }))} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); voegOnderdeelToe(); } }} />
                <input className="invoer" style={{ flex: '1 1 100px' }} placeholder="Categorie (opt.)" value={nieuweEis.categorie} onChange={e => setNieuweEis(n => ({ ...n, categorie: e.target.value }))} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, whiteSpace: 'nowrap' }}>
                  <input type="checkbox" checked={nieuweEis.verplicht} onChange={e => setNieuweEis(n => ({ ...n, verplicht: e.target.checked }))} />
                  Verplicht
                </label>
                <button type="button" className="knop knop-secondair knop-klein" onClick={voegOnderdeelToe}>+ Toevoegen</button>
              </div>
            </div>

            <button className="knop knop-primair" type="submit" disabled={opslaan}>{opslaan ? 'Bezig…' : 'Opslaan'}</button>
          </form>
        </div>
      )}

      {fout && <div className="melding-fout">{fout}</div>}

      {eisen.length === 0 ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2.5rem', cursor: 'default' }}>
          <div style={{ fontSize: 48, marginBottom: '.5rem' }}>🎓</div>
          <p style={{ color: 'var(--tekst-zacht)', margin: 0 }}>Nog geen diploma-eisen ingevoerd.</p>
          <p className="tekst-klein" style={{ marginTop: 4 }}>Voeg de ENVOZ-eisen in via de knop bovenaan. Ze worden zichtbaar op leerlingprofielen.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
          {eisen.map(eis => (
            <div key={eis._id} className="kaart" style={{ cursor: 'default', borderLeft: '3px solid var(--primair)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '.5rem' }}>
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setOpen(open === eis._id ? null : eis._id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700 }}>{eis.diplomaNaam}</span>
                    <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700 }}>{eis.lijn}</span>
                    <span className="tekst-klein">{eis.onderdelen.length} eisen</span>
                  </div>
                  {eis.activiteiten?.length > 0 && (
                    <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {eis.activiteiten.map(a => (
                        <span key={a} style={{ padding: '1px 7px', borderRadius: 10, fontSize: 11, background: 'var(--accent-licht)', color: 'var(--accent)', fontWeight: 600 }}>{a}</span>
                      ))}
                    </div>
                  )}
                </div>
                {kanBeheren && (
                  <div style={{ display: 'flex', gap: '.5rem' }}>
                    <button className="knop knop-secondair knop-klein" onClick={() => startBewerken(eis)}>✎ Bewerken</button>
                    {user.rol === 'directie' && <button className="knop knop-gevaar knop-klein" onClick={() => verwijder(eis._id)}>✕</button>}
                  </div>
                )}
              </div>

              {open === eis._id && eis.onderdelen.length > 0 && (
                <div style={{ marginTop: '.75rem', paddingTop: '.75rem', borderTop: '1px solid var(--border)' }}>
                  {/* Groepeer per categorie */}
                  {Object.entries(
                    eis.onderdelen.reduce((acc, o) => {
                      const cat = o.categorie || 'Overig';
                      if (!acc[cat]) acc[cat] = [];
                      acc[cat].push(o);
                      return acc;
                    }, {})
                  ).map(([cat, items]) => (
                    <div key={cat} style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--tekst-zacht)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{cat}</div>
                      {items.map((o, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', fontSize: 13 }}>
                          <span style={{ color: o.verplicht ? 'var(--primair)' : 'var(--tekst-zacht)', fontSize: 10 }}>●</span>
                          <span>{o.tekst}</span>
                          {!o.verplicht && <span style={{ fontSize: 11, color: 'var(--tekst-zacht)' }}>(optioneel)</span>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
