import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function SnelStart() {
  const { gebruiker } = useAuth();
  const [status, setStatus] = useState(null);
  const [relaties, setRelaties] = useState([]);
  const [rekeningen, setRekeningen] = useState([]);
  const [zoek, setZoek] = useState('');
  const [laden, setLaden] = useState(false);
  const [melding, setMelding] = useState(null);

  // Factuur-formulier
  const [factuurForm, setFactuurForm] = useState({ relatieid: '', omschrijving: 'Zwemlessen Het Startblok', bedragInclBtw: '', btwPercentage: 21, grootboekRekeningId: '' });

  useEffect(() => {
    api.get('/snelstart/status').then(r => setStatus(r.data)).catch(() => setStatus({ geconfigureerd: false }));
  }, []);

  async function laadRelaties() {
    setLaden(true);
    try {
      const r = await api.get('/snelstart/relaties', { params: { zoek } });
      setRelaties(Array.isArray(r.data) ? r.data : []);
    } catch (err) {
      setMelding({ type: 'fout', tekst: err.response?.data?.bericht || 'Fout bij laden relaties' });
    } finally { setLaden(false); }
  }

  async function laadRekeningen() {
    try {
      const r = await api.get('/snelstart/grootboekrekeningen');
      setRekeningen(Array.isArray(r.data) ? r.data : []);
    } catch (err) {
      setMelding({ type: 'fout', tekst: 'Fout bij laden grootboekrekeningen' });
    }
  }

  async function maakFactuur(e) {
    e.preventDefault();
    setLaden(true);
    try {
      await api.post('/snelstart/facturen', { ...factuurForm, bedragInclBtw: parseFloat(factuurForm.bedragInclBtw) });
      setMelding({ type: 'ok', tekst: 'Factuur aangemaakt in SnelStart!' });
      setFactuurForm(f => ({ ...f, relatieid: '', bedragInclBtw: '' }));
    } catch (err) {
      setMelding({ type: 'fout', tekst: err.response?.data?.bericht || 'Fout bij aanmaken factuur' });
    } finally { setLaden(false); }
  }

  return (
    <div className="pagina-container">
      <h1>SnelStart koppeling</h1>

      {/* Status badge */}
      <div className="kaart" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: status?.geconfigureerd ? '#22c55e' : '#ef4444', display: 'inline-block' }} />
          <strong>{status?.geconfigureerd ? 'Verbonden' : 'Niet geconfigureerd'}</strong>
        </div>
        {!status?.geconfigureerd && (
          <p style={{ marginTop: '0.75rem', color: 'var(--tekst-zacht)', fontSize: '0.875rem' }}>
            Voeg <code>SNELSTART_CLIENT_ID</code> en <code>SNELSTART_CLIENT_SECRET</code> toe aan <code>backend/.env</code>.<br />
            Registreer gratis op <strong>developer.snelstart.nl</strong> voor een test-sleutel.
          </p>
        )}
      </div>

      {melding && (
        <div className={melding.type === 'ok' ? 'melding-ok' : 'melding-fout'} style={{ marginBottom: '1rem' }}>
          {melding.tekst}
        </div>
      )}

      {/* Relaties */}
      <div className="kaart" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0 }}>Relaties zoeken</h2>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
          <input className="invoerveld" type="text" placeholder="Zoek op naam..." value={zoek} onChange={e => setZoek(e.target.value)} style={{ flex: 1 }} onKeyDown={e => e.key === 'Enter' && laadRelaties()} />
          <button className="knop knop-primair" onClick={laadRelaties} disabled={laden}>Zoeken</button>
          <button className="knop knop-secondair" onClick={laadRekeningen}>Rekeningen laden</button>
        </div>
        {relaties.length > 0 && (
          <table className="data-tabel">
            <thead><tr><th>Naam</th><th>E-mail</th><th>ID</th><th></th></tr></thead>
            <tbody>
              {relaties.map(r => (
                <tr key={r.id}>
                  <td>{r.naam}</td>
                  <td>{r.email || '—'}</td>
                  <td><code style={{ fontSize: '0.75rem' }}>{r.id}</code></td>
                  <td><button className="knop knop-klein" onClick={() => setFactuurForm(f => ({ ...f, relatieid: r.id }))}>Factuur</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {relaties.length === 0 && laden && <p style={{ color: 'var(--tekst-zacht)' }}>Laden...</p>}
      </div>

      {/* Factuur aanmaken */}
      <div className="kaart">
        <h2 style={{ marginTop: 0 }}>Factuur aanmaken</h2>
        <form onSubmit={maakFactuur}>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <label className="formulier-label">Relatie-ID *</label>
              <input className="invoerveld" required value={factuurForm.relatieid} onChange={e => setFactuurForm(f => ({ ...f, relatieid: e.target.value }))} placeholder="Selecteer uit tabel of voer in" />
            </div>
            <div>
              <label className="formulier-label">Bedrag incl. BTW (€) *</label>
              <input className="invoerveld" required type="number" step="0.01" min="0" value={factuurForm.bedragInclBtw} onChange={e => setFactuurForm(f => ({ ...f, bedragInclBtw: e.target.value }))} placeholder="bijv. 150.00" />
            </div>
            <div>
              <label className="formulier-label">Omschrijving</label>
              <input className="invoerveld" value={factuurForm.omschrijving} onChange={e => setFactuurForm(f => ({ ...f, omschrijving: e.target.value }))} />
            </div>
            <div>
              <label className="formulier-label">BTW %</label>
              <select className="invoerveld" value={factuurForm.btwPercentage} onChange={e => setFactuurForm(f => ({ ...f, btwPercentage: parseInt(e.target.value) }))}>
                <option value={21}>21%</option>
                <option value={9}>9%</option>
                <option value={0}>0% (vrijgesteld)</option>
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="formulier-label">Grootboekrekening *</label>
              {rekeningen.length > 0 ? (
                <select className="invoerveld" required value={factuurForm.grootboekRekeningId} onChange={e => setFactuurForm(f => ({ ...f, grootboekRekeningId: e.target.value }))}>
                  <option value="">— selecteer rekening —</option>
                  {rekeningen.map(r => <option key={r.id} value={r.id}>{r.nummer} – {r.omschrijving}</option>)}
                </select>
              ) : (
                <input className="invoerveld" required value={factuurForm.grootboekRekeningId} onChange={e => setFactuurForm(f => ({ ...f, grootboekRekeningId: e.target.value }))} placeholder="Laad rekeningen of voer ID in" />
              )}
            </div>
          </div>
          <button className="knop knop-primair" type="submit" disabled={laden} style={{ marginTop: '1rem' }}>
            {laden ? 'Bezig...' : 'Factuur aanmaken in SnelStart'}
          </button>
        </form>
      </div>
    </div>
  );
}
