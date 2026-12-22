import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { magBewerken, magVerwijderen, magZwemkaart } from '../utils/rollen';

function DiplomaEisSectie({ studentId, activiteit, kanAfvinken }) {
  const [voortgangen, setVoortgangen] = useState([]);
  const [beschikbaar, setBeschikbaar] = useState([]);
  const [openVoortgang, setOpenVoortgang] = useState(null);
  const [toonToevoegen, setToonToevoegen] = useState(false);
  const [gekozenEis, setGekozenEis] = useState('');
  const [laden, setLaden] = useState(true);
  const [bezig, setBezig] = useState(false);

  const haal = useCallback(async () => {
    setLaden(true);
    try {
      const [vRes, eRes] = await Promise.all([
        apiClient.get(`/diploma/voortgang/${studentId}`),
        apiClient.get('/diploma/eisen'),
      ]);
      setVoortgangen(vRes.data);
      setBeschikbaar(eRes.data);
      // Stel standaard open in op eerste actieve voortgang
      if (vRes.data.length > 0 && !openVoortgang) setOpenVoortgang(vRes.data[0]._id);
    } catch { /* stil */ }
    finally { setLaden(false); }
  }, [studentId]); // eslint-disable-line

  useEffect(() => { haal(); }, [haal]);

  const startDiploma = async () => {
    if (!gekozenEis) return;
    setBezig(true);
    try {
      await apiClient.post(`/diploma/voortgang/${studentId}`, { diplomaEisenId: gekozenEis });
      setToonToevoegen(false); setGekozenEis('');
      await haal();
    } catch { /* stil */ }
    finally { setBezig(false); }
  };

  const toggleOnderdeel = async (voortgangId, onderdeelId, huidigBehaald) => {
    if (!kanAfvinken) return;
    try {
      const { data } = await apiClient.patch(
        `/diploma/voortgang/${studentId}/${voortgangId}/onderdeel/${onderdeelId}`,
        { behaald: !huidigBehaald }
      );
      setVoortgangen(vs => vs.map(v => v._id === voortgangId ? data : v));
    } catch { /* stil */ }
  };

  const [bevestigVoortgang, setBevestigVoortgang] = useState(null);

  const verwijderVoortgang = async (voortgangId) => {
    try {
      await apiClient.delete(`/diploma/voortgang/${studentId}/${voortgangId}`);
      setVoortgangen(vs => vs.filter(v => v._id !== voortgangId));
      setBevestigVoortgang(null);
    } catch { /* stil */ }
  };

  if (laden) return <p className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>Laden…</p>;

  // Suggereer eisen die passen bij de activiteit van de leerling
  const passend = beschikbaar.filter(e => !e.activiteiten?.length || e.activiteiten.includes(activiteit));
  const nochAanwezig = beschikbaar.filter(e => !voortgangen.find(v => v.diplomaEisen?._id === e._id));

  return (
    <div>
      {/* Toevoegen */}
      {kanAfvinken && (
        <div style={{ marginBottom: '1rem' }}>
          {toonToevoegen ? (
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center', padding: '10px 12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <select className="invoer" style={{ flex: '1 1 220px' }} value={gekozenEis} onChange={e => setGekozenEis(e.target.value)}>
                <option value="">Kies diploma…</option>
                {passend.length > 0 && (
                  <optgroup label={`Passend bij ${activiteit || 'groep'}`}>
                    {passend.filter(e => nochAanwezig.find(n => n._id === e._id)).map(e => (
                      <option key={e._id} value={e._id}>{e.diplomaNaam} — {e.lijn}</option>
                    ))}
                  </optgroup>
                )}
                {nochAanwezig.filter(e => !passend.find(p => p._id === e._id)).length > 0 && (
                  <optgroup label="Overige diploma's">
                    {nochAanwezig.filter(e => !passend.find(p => p._id === e._id)).map(e => (
                      <option key={e._id} value={e._id}>{e.diplomaNaam} — {e.lijn}</option>
                    ))}
                  </optgroup>
                )}
              </select>
              <button className="knop knop-primair knop-klein" onClick={startDiploma} disabled={bezig || !gekozenEis}>Starten</button>
              <button className="knop knop-secondair knop-klein" onClick={() => setToonToevoegen(false)}>Annuleren</button>
            </div>
          ) : (
            <button className="knop knop-secondair knop-klein" onClick={() => setToonToevoegen(true)}>+ Diploma toevoegen</button>
          )}
        </div>
      )}

      {voortgangen.length === 0 ? (
        <p className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>
          Geen diploma gekoppeld.{kanAfvinken ? ' Klik "+ Diploma toevoegen" om een ENVOZ-diploma te starten.' : ''}
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          {voortgangen.map(v => {
            const eis = v.diplomaEisen;
            if (!eis) return null;
            const behaald = v.onderdelen.filter(o => o.behaald).length;
            const totaal = v.onderdelen.length;
            const pct = totaal ? Math.round((behaald / totaal) * 100) : 0;
            const isOpen = openVoortgang === v._id;

            return (
              <div key={v._id} style={{ border: `1px solid ${v.diplomaBehaald ? '#bbf7d0' : 'var(--border)'}`, borderRadius: 8, background: v.diplomaBehaald ? '#f0fdf4' : 'var(--bg-kaart)', overflow: 'hidden' }}>
                {/* Header */}
                <button type="button" aria-expanded={isOpen} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', cursor: 'pointer', width: '100%', background: 'none', border: 'none', textAlign: 'left', font: 'inherit', color: 'inherit' }} onClick={() => setOpenVoortgang(isOpen ? null : v._id)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{eis.diplomaNaam}</span>
                      <span style={{ padding: '1px 7px', borderRadius: 10, fontSize: 11, background: '#dbeafe', color: '#1d4ed8', fontWeight: 700 }}>{eis.lijn}</span>
                      {v.diplomaBehaald && <span style={{ padding: '1px 7px', borderRadius: 10, fontSize: 11, background: '#bbf7d0', color: '#065f46', fontWeight: 700 }}>🎓 Behaald!</span>}
                    </div>
                    {/* Progressiebalk */}
                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: v.diplomaBehaald ? '#22c55e' : 'var(--primair)', borderRadius: 3, transition: 'width .4s ease' }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--tekst-zacht)', whiteSpace: 'nowrap' }}>{behaald}/{totaal}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {kanAfvinken && (
                      bevestigVoortgang === v._id ? (
                        <>
                          <button className="knop knop-gevaar knop-klein" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); verwijderVoortgang(v._id); }}>Ja, verwijder</button>
                          <button className="knop knop-secondair knop-klein" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setBevestigVoortgang(null); }}>Annuleer</button>
                        </>
                      ) : (
                        <button className="knop knop-gevaar knop-klein" style={{ fontSize: 11 }} aria-label="Diploma verwijderen" onClick={e => { e.stopPropagation(); setBevestigVoortgang(v._id); }}>✕</button>
                      )
                    )}
                    <span style={{ fontSize: 14, color: 'var(--tekst-zacht)' }} aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </button>

                {/* Checklist */}
                {isOpen && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '10px 14px' }}>
                    {/* Groepeer per categorie */}
                    {Object.entries(
                      v.onderdelen.reduce((acc, o) => {
                        const eisOnderdeel = eis.onderdelen?.find(e => String(e._id) === String(o.onderdeelId));
                        const cat = eisOnderdeel?.categorie || 'Algemeen';
                        if (!acc[cat]) acc[cat] = [];
                        acc[cat].push({ ...o, verplicht: eisOnderdeel?.verplicht !== false });
                        return acc;
                      }, {})
                    ).map(([cat, items]) => (
                      <div key={cat} style={{ marginBottom: '0.75rem' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--tekst-zacht)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{cat}</div>
                        {items.map(o => (
                          <div key={o._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 4px', borderRadius: 5, cursor: kanAfvinken ? 'pointer' : 'default', background: o.behaald ? 'rgba(34,197,94,.07)' : 'transparent' }}
                            onClick={() => toggleOnderdeel(v._id, o._id, o.behaald)}>
                            <div style={{ width: 20, height: 20, borderRadius: 4, border: `2px solid ${o.behaald ? '#22c55e' : 'var(--border)'}`, background: o.behaald ? '#22c55e' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all .15s' }}>
                              {o.behaald && <span style={{ color: '#fff', fontSize: 12, fontWeight: 900 }}>✓</span>}
                            </div>
                            <span style={{ flex: 1, fontSize: 13, textDecoration: o.behaald ? 'line-through' : 'none', color: o.behaald ? 'var(--tekst-zacht)' : 'inherit' }}>{o.tekst}</span>
                            {!o.verplicht && <span style={{ fontSize: 10, color: 'var(--tekst-zacht)' }}>opt.</span>}
                            {o.behaaldDoor?.naam && (
                              <span style={{ fontSize: 10, color: 'var(--tekst-zacht)', whiteSpace: 'nowrap' }}>
                                {new Date(o.behaaldOp).toLocaleDateString('nl-NL', { day: '2-digit', month: 'short' })}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const fmt = (d) => d ? new Date(d).toLocaleDateString('nl-NL') : '-';
const fmtDatum = (d) => d ? new Date(d).toLocaleDateString('nl-NL', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

function AanwezigheidSectie({ studentId, locatie, kanRegistreren }) {
  const vandaag = new Date().toISOString().slice(0, 10);
  const [records, setRecords] = useState([]);
  const [laden, setLaden] = useState(true);
  const [toonAlle, setToonAlle] = useState(false);
  const [toonForm, setToonForm] = useState(false);
  const [form, setForm] = useState({ datum: vandaag, aanwezig: 'true', notitie: '' });
  const [opslaan, setOpslaan] = useState(false);
  const [melding, setMelding] = useState('');

  const haalRecords = () => {
    setLaden(true);
    apiClient.get('/leerling-aanwezigheid', { params: { leerlingId: studentId, limit: 50 } })
      .then(({ data }) => setRecords(data))
      .catch(() => {})
      .finally(() => setLaden(false));
  };

  useEffect(() => { haalRecords(); }, [studentId]); // eslint-disable-line

  const registreer = async (e) => {
    e.preventDefault();
    setOpslaan(true); setMelding('');
    try {
      await apiClient.post('/leerling-aanwezigheid', {
        leerlingId: studentId,
        sessiedatum: form.datum,
        locatie: locatie || 'Onbekend',
        aanwezig: form.aanwezig === 'true',
        notitie: form.notitie,
      });
      setMelding('Opgeslagen ✓');
      setToonForm(false);
      haalRecords();
    } catch (err) {
      setMelding(err.response?.data?.message || 'Fout bij opslaan');
    } finally { setOpslaan(false); }
  };

  if (laden) return <p className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>Laden…</p>;

  const heeftRecords = records.length > 0;

  const aanwezig = heeftRecords ? records.filter(r => r.aanwezig).length : 0;
  const pct = heeftRecords ? Math.round((aanwezig / records.length) * 100) : 0;
  const laatste = records.find(r => r.aanwezig);
  const dagenGeleden = laatste
    ? Math.floor((Date.now() - new Date(laatste.sessiedatum)) / 86400000)
    : null;

  const pctKleur = pct >= 75 ? '#10b981' : pct >= 50 ? 'var(--accent)' : '#ef4444';
  const urgentieKleur = dagenGeleden === null ? '#ef4444'
    : dagenGeleden >= 28 ? '#ef4444'
    : dagenGeleden >= 14 ? 'var(--accent)'
    : '#10b981';

  const zichtbaar = toonAlle ? records : records.slice(0, 8);

  return (
    <>
      {/* Registratieknop + formulier */}
      {kanRegistreren && (
        <div style={{ marginBottom: '1.25rem' }}>
          <button
            className="knop knop-primair knop-klein"
            onClick={() => { setToonForm(t => !t); setMelding(''); }}
          >
            {toonForm ? '✕ Annuleren' : '+ Registreer sessie'}
          </button>
          {melding && (
            <span style={{ marginLeft: 12, fontSize: 13, color: melding.startsWith('Fout') ? 'var(--gevaar)' : '#10b981', fontWeight: 600 }}>
              {melding}
            </span>
          )}
          {toonForm && (
            <form onSubmit={registreer} style={{ marginTop: '0.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end', padding: '12px 14px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div>
                <label className="invoer-label">Datum</label>
                <input className="invoer" type="date" value={form.datum} max={vandaag} onChange={e => setForm(f => ({ ...f, datum: e.target.value }))} style={{ width: 150 }} />
              </div>
              <div>
                <label className="invoer-label">Aanwezigheid</label>
                <select className="invoer" value={form.aanwezig} onChange={e => setForm(f => ({ ...f, aanwezig: e.target.value }))} style={{ width: 130 }}>
                  <option value="true">Aanwezig</option>
                  <option value="false">Afwezig</option>
                </select>
              </div>
              <div style={{ flex: '1 1 160px' }}>
                <label className="invoer-label">Notitie (optioneel)</label>
                <input className="invoer" style={{ width: '100%' }} placeholder="Bijv. te laat, ziek…" value={form.notitie} onChange={e => setForm(f => ({ ...f, notitie: e.target.value }))} maxLength={200} />
              </div>
              <button className="knop knop-primair knop-klein" type="submit" disabled={opslaan}>
                {opslaan ? 'Bezig…' : 'Opslaan'}
              </button>
            </form>
          )}
        </div>
      )}

      {!heeftRecords ? (
        <p className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>Nog geen aanwezigheidsregistraties.</p>
      ) : (
        <>
      {/* Stat-rij */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {[
          {
            label: 'Laatste aanwezigheid',
            waarde: laatste ? fmtDatum(laatste.sessiedatum) : 'Nooit',
            sub: dagenGeleden !== null ? `${dagenGeleden} dag${dagenGeleden !== 1 ? 'en' : ''} geleden` : '—',
            kleur: urgentieKleur,
          },
          { label: 'Aanwezig', waarde: aanwezig, sub: `van ${records.length} sessies`, kleur: '#10b981' },
          { label: '% aanwezig', waarde: `${pct}%`, sub: 'over alle sessies', kleur: pctKleur },
        ].map(s => (
          <div key={s.label} style={{ flex: '1 1 130px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', borderTop: `3px solid ${s.kleur}` }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.kleur, lineHeight: 1 }}>{s.waarde}</div>
            <div className="tekst-klein" style={{ marginTop: 2 }}>{s.label}</div>
            <div className="tekst-klein" style={{ color: 'var(--tekst-zacht)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Progressiebalk */}
      <div style={{ height: 8, background: 'var(--border)', borderRadius: 4, overflow: 'hidden', marginBottom: '1.25rem' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: pctKleur, borderRadius: 4, transition: 'width .5s ease' }} />
      </div>

      {/* Sessielijst */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {zichtbaar.map(r => (
          <div key={r._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderRadius: 6, background: r.aanwezig ? '#f0fdf4' : '#fef2f2', border: `1px solid ${r.aanwezig ? '#bbf7d0' : '#fecaca'}` }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{fmtDatum(r.sessiedatum)}</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {r.notitie && <span className="tekst-klein" style={{ color: 'var(--tekst-zacht)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.notitie}</span>}
              <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: r.aanwezig ? '#bbf7d0' : '#fecaca', color: r.aanwezig ? '#065f46' : '#991b1b' }}>
                {r.aanwezig ? 'Aanwezig' : 'Afwezig'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {records.length > 8 && (
        <button className="knop knop-secondair knop-klein" style={{ marginTop: '0.75rem' }} onClick={() => setToonAlle(t => !t)}>
          {toonAlle ? 'Minder tonen' : `Alle ${records.length} sessies tonen`}
        </button>
      )}
        </>
      )}
    </>
  );
}

function StudentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const [nieuwOnderdeel, setNieuwOnderdeel] = useState('');
  const [bevestigVerwijder, setBevestigVerwijder] = useState(false);

  const kanBewerken = magBewerken(user?.rol);
  const kanVerwijderen = magVerwijderen(user?.rol);
  const kanZwemkaart = magZwemkaart(user?.rol);

  useEffect(() => {
    let cancelled = false;
    setLaden(true); setFout('');
    apiClient.get(`/students/${id}`)
      .then(({ data }) => { if (!cancelled) setStudent(data); })
      .catch(err => { if (!cancelled) setFout(err.response?.data?.message || 'Kon leerling niet ophalen'); })
      .finally(() => { if (!cancelled) setLaden(false); });
    return () => { cancelled = true; };
  }, [id]);

  const handleVerwijder = async () => {
    try { await apiClient.delete(`/students/${id}`); navigate('/'); }
    catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); setBevestigVerwijder(false); }
  };

  const handleVoegToe = async (e) => {
    e.preventDefault();
    if (!nieuwOnderdeel.trim()) return;
    try {
      const { data } = await apiClient.post(`/students/${id}/zwemkaart`, { onderdeel: nieuwOnderdeel.trim() });
      setStudent(data); setNieuwOnderdeel('');
    } catch (err) { setFout(err.response?.data?.message || 'Toevoegen mislukt'); }
  };

  const handleStatus = async (item, status) => {
    try { const { data } = await apiClient.put(`/students/${id}/zwemkaart/${item._id}`, { status }); setStudent(data); }
    catch (err) { setFout(err.response?.data?.message || 'Bijwerken mislukt'); }
  };

  const handleOpmerking = async (item, opmerking) => {
    try { const { data } = await apiClient.put(`/students/${id}/zwemkaart/${item._id}`, { opmerking }); setStudent(data); }
    catch (err) { setFout(err.response?.data?.message || 'Bijwerken mislukt'); }
  };

  const handleVerwijderItem = async (item) => {
    try { const { data } = await apiClient.delete(`/students/${id}/zwemkaart/${item._id}`); setStudent(data); }
    catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); }
  };

  if (laden) return <p className="melding">Laden...</p>;
  if (!student) return <p className="melding melding-fout">{fout || 'Leerling niet gevonden'}</p>;

  const pct = student.zwemkaart?.length
    ? Math.round(student.zwemkaart.filter(i => i.status === 'behaald').length / student.zwemkaart.length * 100)
    : null;

  return (
    <div className="pagina">
      <div className="pagina-header">
        <div>
          <h1>{student.naam}</h1>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            {student.locatie && <span className="badge badge-blauw">{student.locatie}</span>}
            {student.activiteit && <span className="badge badge-oranje">{student.activiteit}</span>}
          </div>
        </div>
        <div className="knoppenrij">
          {kanBewerken && <Link to={`/leerlingen/${id}/bewerken`} className="btn btn-blauw">Bewerken</Link>}
          {kanVerwijderen && <button type="button" className="btn btn-gevaar" onClick={() => setBevestigVerwijder(true)}>Verwijderen</button>}
        </div>
      </div>
      {fout && <p className="melding melding-fout">{fout}</p>}

      {bevestigVerwijder && (
        <div className="bevestig-overlay">
          <div className="bevestig-kaart">
            <p>Weet je zeker dat je <strong>{student.naam}</strong> wilt verwijderen? Dit kan niet ongedaan worden gemaakt.</p>
            <div className="knoppenrij">
              <button type="button" className="btn btn-ghost" onClick={() => setBevestigVerwijder(false)}>Annuleren</button>
              <button type="button" className="btn btn-gevaar" onClick={handleVerwijder}>Verwijderen</button>
            </div>
          </div>
        </div>
      )}

      <section className="profiel-sectie">
        <h2>Profiel</h2>
        <dl className="profiel-grid">
          <dt>Geboortedatum</dt><dd>{fmt(student.geboortedatum)}</dd>
          <dt>Beperking</dt><dd>{student.beperking || '-'}</dd>
          <dt>Niveau</dt><dd>{student.niveau || '-'}</dd>
          <dt>Wat werkt wel</dt><dd>{student.watWerktInWater || '-'}</dd>
          <dt>Wat werkt niet</dt><dd>{student.watWerktNietInWater || '-'}</dd>
          <dt>Medisch</dt><dd>{student.medischeAandachtspunten || '-'}</dd>
        </dl>
      </section>

      <section className="profiel-sectie">
        <h2>Medische details</h2>
        <dl className="profiel-grid">
          <dt>Toevallen</dt>
          <dd>
            {student.heeftToevallen ? <span className="badge badge-oranje">Ja</span> : <span className="badge badge-grijs">Nee</span>}
            {student.heeftToevallen && student.toevallenToelichting && <span style={{ marginLeft: 8 }}>{student.toevallenToelichting}</span>}
          </dd>
          <dt>Allergieën</dt>
          <dd>
            {student.heeftAllergieën ? <span className="badge badge-oranje">Ja</span> : <span className="badge badge-grijs">Nee</span>}
            {student.heeftAllergieën && student.allergieënToelichting && <span style={{ marginLeft: 8 }}>{student.allergieënToelichting}</span>}
          </dd>
          <dt>Medicijnen</dt>
          <dd>
            {student.gebruiktMedicijnen ? <span className="badge badge-oranje">Ja</span> : <span className="badge badge-grijs">Nee</span>}
            {student.gebruiktMedicijnen && student.medicijnenToelichting && <span style={{ marginLeft: 8 }}>{student.medicijnenToelichting}</span>}
          </dd>
        </dl>
      </section>

      <section className="profiel-sectie">
        <h2>Contactpersoon</h2>
        <dl className="profiel-grid">
          <dt>Naam</dt><dd>{student.contactpersoon?.naam || '-'}</dd>
          <dt>Relatie</dt><dd>{student.contactpersoon?.relatie || '-'}</dd>
          <dt>Telefoon</dt><dd>{student.contactpersoon?.telefoon || '-'}</dd>
          <dt>E-mail</dt><dd>{student.contactpersoon?.email || '-'}</dd>
        </dl>
      </section>

      {/* Voortgangsgrafiek */}
      {student.zwemkaart?.length > 0 && (
        <section className="profiel-sectie">
          <h2>Voortgang</h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            {[
              { label: 'Behaald', waarde: student.zwemkaart.filter(i => i.status === 'behaald').length, kleur: '#22c55e' },
              { label: 'Niet behaald', waarde: student.zwemkaart.filter(i => i.status !== 'behaald').length, kleur: '#e5e7eb' },
            ].map(({ label, waarde, kleur }) => (
              <div key={label} style={{ flex: 1, minWidth: 100, background: 'var(--kaart-achtergrond, #f9fafb)', borderRadius: 8, padding: '0.75rem 1rem', borderTop: `4px solid ${kleur}` }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1 }}>{waarde}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--tekst-zacht)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
            {pct !== null && (
              <div style={{ flex: 1, minWidth: 100, background: 'var(--kaart-achtergrond, #f9fafb)', borderRadius: 8, padding: '0.75rem 1rem', borderTop: '4px solid #006bbd' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1 }}>{pct}%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--tekst-zacht)', marginTop: 4 }}>Totaal behaald</div>
              </div>
            )}
          </div>
          {pct !== null && (
            <div style={{ position: 'relative', height: 24, background: '#e5e7eb', borderRadius: 12, overflow: 'hidden', marginTop: '0.5rem' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#006bbd,#0084e8)', borderRadius: 12, transition: 'width 0.5s ease' }} />
              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', fontWeight: 600, color: pct > 85 ? '#fff' : '#374151' }}>{pct}%</span>
            </div>
          )}
        </section>
      )}

      <section className="profiel-sectie">
        <h2>Aanwezigheid</h2>
        <AanwezigheidSectie
          studentId={id}
          locatie={student.locatie}
          kanRegistreren={['vrijwilliger', 'coordinator', 'directie'].includes(user?.rol)}
        />
      </section>

      <section className="profiel-sectie">
        <h2>ENVOZ diploma-eisen</h2>
        <DiplomaEisSectie
          studentId={id}
          activiteit={student.activiteit}
          kanAfvinken={['vrijwilliger', 'coordinator', 'directie'].includes(user?.rol)}
        />
      </section>

      <section className="profiel-sectie">
        <div className="sectie-titel">
          <h2>Digitale zwemkaart</h2>
        </div>
        {student.zwemkaart.length === 0 ? <p className="melding">Nog geen onderdelen toegevoegd</p> : (
          <div className="zwemkaart-wrap">
            <table className="zwemkaart-tabel">
              <thead>
                <tr>
                  <th scope="col">Onderdeel</th>
                  <th scope="col">Status</th>
                  <th scope="col">Opmerking</th>
                  {kanVerwijderen && <th scope="col" style={{ width: 90 }}></th>}
                </tr>
              </thead>
              <tbody>
                {student.zwemkaart.map(item => (
                  <tr key={item._id}>
                    <td>{item.onderdeel}</td>
                    <td>
                      {kanZwemkaart
                        ? <select value={item.status} onChange={e => handleStatus(item, e.target.value)}>
                            <option value="behaald">Behaald</option>
                            <option value="niet behaald">Niet behaald</option>
                          </select>
                        : <span className={`badge badge-${item.status === 'behaald' ? 'groen' : 'grijs'}`}>{item.status}</span>}
                    </td>
                    <td>
                      {kanZwemkaart
                        ? <input type="text" defaultValue={item.opmerking} onBlur={e => { if (e.target.value !== item.opmerking) handleOpmerking(item, e.target.value); }} />
                        : item.opmerking || '-'}
                    </td>
                    {kanVerwijderen && (
                      <td><button type="button" className="btn btn-gevaar btn-klein" onClick={() => handleVerwijderItem(item)}>Verwijder</button></td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {kanZwemkaart && (
          <form onSubmit={handleVoegToe} className="inline-formulier">
            <input type="text" placeholder="Nieuw onderdeel..." value={nieuwOnderdeel} onChange={e => setNieuwOnderdeel(e.target.value)} />
            <button type="submit" className="btn btn-primair">Toevoegen</button>
          </form>
        )}
      </section>
    </div>
  );
}

export default StudentDetail;
