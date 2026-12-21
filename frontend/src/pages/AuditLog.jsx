import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';

const MODELLEN = ['', 'User', 'Student', 'Badindeling', 'SnelStartRelatie', 'SnelStartFactuur'];
const ACTIES = ['', 'aangemaakt', 'bijgewerkt', 'verwijderd', 'ingelogd'];

const fmt = (d) => new Date(d).toLocaleString('nl-NL', { dateStyle: 'short', timeStyle: 'short' });

const ACTIE_KLEUR = {
  aangemaakt: 'badge-groen',
  bijgewerkt: 'badge-blauw',
  verwijderd: 'badge-rood',
  ingelogd: 'badge-grijs',
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [totaal, setTotaal] = useState(0);
  const [laden, setLaden] = useState(false);
  const [fout, setFout] = useState('');
  const [filters, setFilters] = useState({ model: '', actie: '', zoek: '' });
  const [pagina, setPagina] = useState(0);
  const perPagina = 50;

  const laadLogs = useCallback(async () => {
    setLaden(true); setFout('');
    try {
      const params = { limit: perPagina, skip: pagina * perPagina };
      if (filters.model) params.model = filters.model;
      if (filters.actie) params.actie = filters.actie;
      if (filters.zoek) params.zoek = filters.zoek;
      const { data } = await apiClient.get('/auditlog', { params });
      setLogs(data.logs || []);
      setTotaal(data.totaal || 0);
    } catch (err) {
      setFout(err.response?.data?.message || 'Kon auditlog niet laden');
    } finally { setLaden(false); }
  }, [filters, pagina]);

  useEffect(() => { laadLogs(); }, [laadLogs]);

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPagina(0); };
  const aantalPaginas = Math.ceil(totaal / perPagina);

  return (
    <div className="pagina-container">
      <h1>Auditlog</h1>
      <p style={{ color: 'var(--tekst-zacht)', marginTop: 0 }}>{totaal} registraties totaal</p>

      {/* Filters */}
      <div className="kaart" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 180px' }}>
            <label className="formulier-label">Model</label>
            <select className="invoerveld" value={filters.model} onChange={e => setFilter('model', e.target.value)}>
              {MODELLEN.map(m => <option key={m} value={m}>{m || 'Alle modellen'}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 150px' }}>
            <label className="formulier-label">Actie</label>
            <select className="invoerveld" value={filters.actie} onChange={e => setFilter('actie', e.target.value)}>
              {ACTIES.map(a => <option key={a} value={a}>{a || 'Alle acties'}</option>)}
            </select>
          </div>
          <div style={{ flex: '2 1 200px' }}>
            <label className="formulier-label">Zoeken op gebruiker of naam</label>
            <input className="invoerveld" type="search" placeholder="Typ naam..." value={filters.zoek} onChange={e => setFilter('zoek', e.target.value)} />
          </div>
          <button className="knop knop-secondair" onClick={() => { setFilters({ model: '', actie: '', zoek: '' }); setPagina(0); }}>Wis filters</button>
        </div>
      </div>

      {fout && <div className="melding-fout" style={{ marginBottom: '1rem' }}>{fout}</div>}

      {/* Tabel */}
      <div className="kaart" style={{ padding: 0, overflow: 'hidden' }}>
        {laden ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--tekst-zacht)' }}>Laden...</p>
        ) : logs.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--tekst-zacht)' }}>Geen registraties gevonden</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-tabel">
              <thead>
                <tr>
                  <th>Tijdstip</th>
                  <th>Gebruiker</th>
                  <th>Actie</th>
                  <th>Model</th>
                  <th>Naam</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.875rem' }}>{fmt(log.createdAt)}</td>
                    <td>{log.gebruikerNaam || '—'}</td>
                    <td><span className={`badge ${ACTIE_KLEUR[log.actie] || 'badge-grijs'}`}>{log.actie}</span></td>
                    <td style={{ fontSize: '0.875rem', color: 'var(--tekst-zacht)' }}>{log.model || '—'}</td>
                    <td>{log.documentNaam || '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--tekst-zacht)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paginering */}
      {aantalPaginas > 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap' }}>
          <button className="knop knop-secondair" disabled={pagina === 0} onClick={() => setPagina(p => p - 1)}>← Vorige</button>
          <span style={{ padding: '0.5rem 1rem', color: 'var(--tekst-zacht)' }}>Pagina {pagina + 1} van {aantalPaginas}</span>
          <button className="knop knop-secondair" disabled={pagina >= aantalPaginas - 1} onClick={() => setPagina(p => p + 1)}>Volgende →</button>
        </div>
      )}
    </div>
  );
}
