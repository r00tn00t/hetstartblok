import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES } from '../utils/rollen';

const BAAN_TYPES = ['ondiep', 'diep', 'overig'];
const LEEG_BAAN = { naam: '', type: 'ondiep', vrijwilliger: '', leerlingen: [] };
const LEEG_TS = { tijdVan: '', tijdTot: '', banen: [{ ...LEEG_BAAN }] };
const LEEG = { datum: '', locatie: '', opmerkingen: '', afwezig: [], tijdsloten: [{ ...LEEG_TS }] };

function BadindelingForm() {
  const { id } = useParams();
  const isBewerken = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ ...LEEG, locatie: user?.rol === 'coordinator' ? user.locatie : '' });
  const [laden, setLaden] = useState(isBewerken);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const [afwezigInput, setAfwezigInput] = useState('');

  useEffect(() => {
    if (!isBewerken) return;
    apiClient.get(`/badindeling/${id}`)
      .then(({ data }) => setForm({ ...data, datum: data.datum ? new Date(data.datum).toISOString().slice(0, 10) : '' }))
      .catch(err => setFout(err.response?.data?.message || 'Kon badindeling niet ophalen'))
      .finally(() => setLaden(false));
  }, [id, isBewerken]);

  const setVeld = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const setTijdslot = (ti, k, v) => setForm(f => {
    const ts = [...f.tijdsloten]; ts[ti] = { ...ts[ti], [k]: v }; return { ...f, tijdsloten: ts };
  });

  const setBaan = (ti, bi, k, v) => setForm(f => {
    const ts = [...f.tijdsloten];
    const banen = [...ts[ti].banen];
    banen[bi] = { ...banen[bi], [k]: v };
    ts[ti] = { ...ts[ti], banen };
    return { ...f, tijdsloten: ts };
  });

  const voegTijdslotToe = () => setForm(f => ({ ...f, tijdsloten: [...f.tijdsloten, { ...LEEG_TS, banen: [{ ...LEEG_BAAN }] }] }));
  const verwijderTijdslot = (ti) => setForm(f => ({ ...f, tijdsloten: f.tijdsloten.filter((_, i) => i !== ti) }));

  const voegBaanToe = (ti) => setForm(f => {
    const ts = [...f.tijdsloten]; ts[ti] = { ...ts[ti], banen: [...ts[ti].banen, { ...LEEG_BAAN }] }; return { ...f, tijdsloten: ts };
  });
  const verwijderBaan = (ti, bi) => setForm(f => {
    const ts = [...f.tijdsloten]; ts[ti] = { ...ts[ti], banen: ts[ti].banen.filter((_, i) => i !== bi) }; return { ...f, tijdsloten: ts };
  });

  const voegLeerlingToe = (ti, bi, naam) => {
    if (!naam.trim()) return;
    setBaan(ti, bi, 'leerlingen', [...(form.tijdsloten[ti].banen[bi].leerlingen || []), { naam: naam.trim(), status: 'aanwezig' }]);
  };
  const verwijderLeerling = (ti, bi, li) => {
    const huidig = form.tijdsloten[ti].banen[bi].leerlingen;
    setBaan(ti, bi, 'leerlingen', huidig.filter((_, i) => i !== li));
  };

  const voegAfwezigToe = () => {
    if (!afwezigInput.trim()) return;
    setForm(f => ({ ...f, afwezig: [...(f.afwezig || []), afwezigInput.trim()] }));
    setAfwezigInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try {
      if (isBewerken) { const { data } = await apiClient.put(`/badindeling/${id}`, form); navigate(`/badindeling/${data._id}`); }
      else { const { data } = await apiClient.post('/badindeling', form); navigate(`/badindeling/${data._id}`); }
    } catch (err) { setFout(err.response?.data?.message || 'Opslaan mislukt'); }
    finally { setBezig(false); }
  };

  if (laden) return <p className="melding">Laden...</p>;

  return (
    <div className="pagina">
      <h1>{isBewerken ? 'Badindeling bewerken' : 'Nieuwe badindeling'}</h1>
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit}>

        <div className="profiel-sectie">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label className="formulier-label">Datum *</label>
              <input type="date" value={form.datum} onChange={setVeld('datum')} required style={{ display: 'block', width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }} />
            </div>
            <div>
              <label className="formulier-label">Locatie *</label>
              <select value={form.locatie} onChange={setVeld('locatie')} required disabled={user?.rol === 'coordinator'} style={{ display: 'block', width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
                <option value="">— kies locatie —</option>
                {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label className="formulier-label">Opmerkingen</label>
            <textarea value={form.opmerkingen} onChange={setVeld('opmerkingen')} style={{ display: 'block', width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', minHeight: 60, background: 'var(--bg-kaart)', color: 'var(--text)' }} />
          </div>
        </div>

        {/* Afwezigen */}
        <div className="profiel-sectie">
          <div className="sectie-titel"><h2>Afwezig / oproep</h2></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {(form.afwezig || []).map((n, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 999, padding: '2px 10px', fontSize: '0.85rem' }}>
                {n}
                <button type="button" onClick={() => setForm(f => ({ ...f, afwezig: f.afwezig.filter((_, j) => j !== i) }))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gevaar)', fontWeight: 700, lineHeight: 1 }}>✕</button>
              </span>
            ))}
          </div>
          <div className="inline-formulier">
            <input type="text" placeholder="Naam (instructeur of leerling)..." value={afwezigInput} onChange={e => setAfwezigInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), voegAfwezigToe())} />
            <button type="button" className="btn btn-secundair" onClick={voegAfwezigToe}>Toevoegen</button>
          </div>
        </div>

        {/* Tijdsloten */}
        {form.tijdsloten.map((ts, ti) => (
          <div key={ti} className="profiel-sectie">
            <div className="sectie-titel">
              <h2>Tijdslot {ti + 1}</h2>
              {form.tijdsloten.length > 1 && <button type="button" className="btn btn-gevaar btn-klein" onClick={() => verwijderTijdslot(ti)}>Verwijder tijdslot</button>}
            </div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div>
                <label className="formulier-label">Van</label>
                <input type="time" value={ts.tijdVan} onChange={e => setTijdslot(ti, 'tijdVan', e.target.value)} required style={{ display: 'block', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }} />
              </div>
              <div>
                <label className="formulier-label">Tot</label>
                <input type="time" value={ts.tijdTot} onChange={e => setTijdslot(ti, 'tijdTot', e.target.value)} required style={{ display: 'block', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit', background: 'var(--bg-kaart)', color: 'var(--text)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
              {ts.banen.map((baan, bi) => (
                <BaanEditor key={bi} baan={baan} ti={ti} bi={bi} setBaan={setBaan} verwijderBaan={verwijderBaan} voegLeerlingToe={voegLeerlingToe} verwijderLeerling={verwijderLeerling} kanVerwijder={ts.banen.length > 1} />
              ))}
              <button type="button" className="btn btn-ghost" style={{ alignSelf: 'start', marginTop: 4 }} onClick={() => voegBaanToe(ti)}>+ Baan toevoegen</button>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-ghost" onClick={voegTijdslotToe} style={{ marginBottom: 20 }}>+ Tijdslot toevoegen</button>

        <div className="knoppenrij">
          <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Opslaan...' : isBewerken ? 'Wijzigingen opslaan' : 'Badindeling aanmaken'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/badindeling')}>Annuleren</button>
        </div>
      </form>
    </div>
  );
}

function BaanEditor({ baan, ti, bi, setBaan, verwijderBaan, voegLeerlingToe, verwijderLeerling, kanVerwijder }) {
  const [leerlingInput, setLeerlingInput] = useState('');

  const voeg = () => { voegLeerlingToe(ti, bi, leerlingInput); setLeerlingInput(''); };

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <input type="text" placeholder="Naam baan (bijv. Baan 1, ondiep)" value={baan.naam} onChange={e => setBaan(ti, bi, 'naam', e.target.value)} style={{ flex: 1, padding: '5px 8px', border: '1px solid var(--border)', borderRadius: 4, font: 'inherit', fontSize: '0.9rem', background: 'var(--bg-kaart)', color: 'var(--text)' }} />
        {kanVerwijder && <button type="button" className="btn btn-gevaar btn-klein" onClick={() => verwijderBaan(ti, bi)} style={{ marginLeft: 6 }}>✕</button>}
      </div>
      <select value={baan.type} onChange={e => setBaan(ti, bi, 'type', e.target.value)} style={{ width: '100%', marginBottom: 8, padding: '5px 8px', border: '1px solid var(--border)', borderRadius: 4, font: 'inherit', fontSize: '0.85rem', background: 'var(--bg-kaart)', color: 'var(--text)' }}>
        <option value="ondiep">Ondiep</option>
        <option value="diep">Diep</option>
        <option value="overig">Overig</option>
      </select>
      <input type="text" placeholder="Vrijwilliger / instructeur" value={baan.vrijwilliger} onChange={e => setBaan(ti, bi, 'vrijwilliger', e.target.value)} style={{ width: '100%', marginBottom: 8, padding: '5px 8px', border: '1px solid var(--border)', borderRadius: 4, font: 'inherit', fontSize: '0.85rem', fontWeight: 700, background: 'var(--bg-kaart)', color: 'var(--accent)' }} />
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 8px' }}>
        {baan.leerlingen?.map((l, li) => (
          <li key={li} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '2px 0' }}>
            <span>{l.naam}</span>
            <button type="button" onClick={() => verwijderLeerling(ti, bi, li)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gevaar)', fontSize: '0.78rem', fontWeight: 700 }}>✕</button>
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', gap: 4 }}>
        <input type="text" placeholder="Leerling toevoegen..." value={leerlingInput} onChange={e => setLeerlingInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), voeg())} style={{ flex: 1, padding: '4px 7px', border: '1px solid var(--border)', borderRadius: 4, font: 'inherit', fontSize: '0.82rem', background: 'var(--bg-kaart)', color: 'var(--text)' }} />
        <button type="button" onClick={voeg} style={{ padding: '4px 10px', background: 'var(--primair)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700 }}>+</button>
      </div>
    </div>
  );
}

export default BadindelingForm;
