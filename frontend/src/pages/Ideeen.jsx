import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

const STATUS_LABEL = { nieuw: 'Nieuw', 'in-behandeling': 'In behandeling', gepland: 'Gepland', afgewezen: 'Afgewezen' };
const STATUS_KLEUR = {
  nieuw: { bg: '#e0f2fe', tekst: '#0369a1' },
  'in-behandeling': { bg: '#fef9c3', tekst: '#a16207' },
  gepland: { bg: '#d1fae5', tekst: '#065f46' },
  afgewezen: { bg: '#fee2e2', tekst: '#991b1b' },
};

export default function Ideeen() {
  const { user } = useAuth();
  const kanBeheren = ['coordinator', 'directie'].includes(user.rol);

  const [ideen, setIdeen] = useState([]);
  const [laden, setLaden] = useState(false);
  const [fout, setFout] = useState('');
  const [zoek, setZoek] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [nieuwFormulier, setNieuwFormulier] = useState(false);
  const [formulier, setFormulier] = useState({ titel: '', beschrijving: '' });
  const [verzenden, setVerzenden] = useState(false);
  const [openIdee, setOpenIdee] = useState(null);
  const [reactieText, setReactieText] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('');

  const haalIdeen = useCallback(async () => {
    setLaden(true);
    try {
      const params = {};
      if (zoek) params.zoek = zoek;
      if (statusFilter) params.status = statusFilter;
      const { data } = await apiClient.get('/ideeen', { params });
      setIdeen(data);
    } catch { setFout('Fout bij ophalen ideeën'); }
    finally { setLaden(false); }
  }, [zoek, statusFilter]);

  useEffect(() => { haalIdeen(); }, [haalIdeen]);

  const dienIn = async (e) => {
    e.preventDefault();
    if (!formulier.titel.trim() || !formulier.beschrijving.trim()) return;
    setVerzenden(true);
    try {
      await apiClient.post('/ideeen', formulier);
      setFormulier({ titel: '', beschrijving: '' });
      setNieuwFormulier(false);
      await haalIdeen();
    } catch { setFout('Fout bij indienen idee'); }
    finally { setVerzenden(false); }
  };

  const stem = async (id) => {
    try {
      await apiClient.patch(`/ideeen/${id}/stem`);
      await haalIdeen();
    } catch { /* stil falen */ }
  };

  const slaReactieOp = async (ideeId) => {
    try {
      await apiClient.patch(`/ideeen/${ideeId}`, { status: statusUpdate, reactie: reactieText });
      setOpenIdee(null);
      await haalIdeen();
    } catch { setFout('Fout bij opslaan reactie'); }
  };

  const verwijder = async (id) => {
    if (!confirm('Idee verwijderen?')) return;
    try {
      await apiClient.delete(`/ideeen/${id}`);
      await haalIdeen();
    } catch { setFout('Fout bij verwijderen'); }
  };

  const heeftGestemd = (idee) => idee.stemmen?.includes(user._id);

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Ideeënbus</h1>
          <p className="tekst-klein" style={{ marginTop: 4 }}>Deel jouw ideeën voor het platform</p>
        </div>
        <button className="knop knop-primair" onClick={() => setNieuwFormulier(!nieuwFormulier)}>
          {nieuwFormulier ? '✕ Annuleren' : '+ Idee indienen'}
        </button>
      </div>

      {/* Nieuw idee formulier */}
      {nieuwFormulier && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>Nieuw idee</h2>
          <form onSubmit={dienIn}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="invoer-label">Titel *</label>
              <input className="invoer" style={{ width: '100%' }} placeholder="Korte omschrijving van je idee" value={formulier.titel} onChange={e => setFormulier(f => ({ ...f, titel: e.target.value }))} maxLength={120} required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="invoer-label">Beschrijving *</label>
              <textarea className="invoer" style={{ width: '100%', minHeight: 100, resize: 'vertical' }} placeholder="Beschrijf je idee uitgebreid…" value={formulier.beschrijving} onChange={e => setFormulier(f => ({ ...f, beschrijving: e.target.value }))} maxLength={2000} required />
            </div>
            <button className="knop knop-primair" type="submit" disabled={verzenden}>
              {verzenden ? 'Bezig…' : 'Indienen'}
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <input className="invoerveld" style={{ flex: '1 1 180px' }} placeholder="Zoeken…" value={zoek} onChange={e => setZoek(e.target.value)} />
        <select className="invoerveld" style={{ flex: '0 0 170px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">Alle statussen</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {fout && <div className="melding-fout">{fout}</div>}

      {laden ? <p className="tekst-klein">Laden…</p> : ideen.length === 0 ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: 48, marginBottom: '.5rem' }}>💡</div>
          <p style={{ color: 'var(--tekst-zacht)' }}>Nog geen ideeën. Wees de eerste!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {ideen.map(idee => {
            const kleur = STATUS_KLEUR[idee.status] || STATUS_KLEUR.nieuw;
            return (
              <div key={idee._id} className="kaart" style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem' }}>{idee.titel}</span>
                      <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: kleur.bg, color: kleur.tekst }}>
                        {STATUS_LABEL[idee.status]}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--tekst-zacht)' }}>{idee.beschrijving}</p>
                    <div className="tekst-klein">
                      Ingediend door {idee.ingestuurdDoor?.naam} · {new Date(idee.createdAt).toLocaleDateString('nl-NL')}
                    </div>
                    {idee.reactie && (
                      <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: 6, background: 'var(--accent-licht)', borderLeft: '3px solid var(--accent)', fontSize: '0.88rem' }}>
                        <strong>Reactie:</strong> {idee.reactie}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 56 }}>
                    <button
                      onClick={() => stem(idee._id)}
                      style={{ background: heeftGestemd(idee) ? 'var(--accent)' : 'var(--accent-licht)', color: heeftGestemd(idee) ? '#fff' : 'var(--accent)', border: '1.5px solid var(--accent)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}
                    >
                      👍
                    </button>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{idee.stemmen?.length || 0}</span>
                  </div>
                </div>
                {(kanBeheren || idee.ingestuurdDoor?._id === user._id) && (
                  <div style={{ display: 'flex', gap: '.5rem', marginTop: '12px', flexWrap: 'wrap' }}>
                    {kanBeheren && (
                      <button className="knop knop-secondair knop-klein" onClick={() => { setOpenIdee(idee._id); setReactieText(idee.reactie || ''); setStatusUpdate(idee.status); }}>
                        Reageren
                      </button>
                    )}
                    {(idee.ingestuurdDoor?._id === user._id || user.rol === 'directie') && (
                      <button className="knop knop-gevaar knop-klein" onClick={() => verwijder(idee._id)}>
                        Verwijder
                      </button>
                    )}
                  </div>
                )}

                {/* Reactie-panel */}
                {openIdee === idee._id && (
                  <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <label className="invoer-label">Status</label>
                      <select className="invoerveld" value={statusUpdate} onChange={e => setStatusUpdate(e.target.value)}>
                        {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <label className="invoer-label">Reactie</label>
                      <textarea className="invoerveld" style={{ minHeight: 72, resize: 'vertical' }} value={reactieText} onChange={e => setReactieText(e.target.value)} placeholder="Optionele toelichting…" maxLength={1000} />
                    </div>
                    <div style={{ display: 'flex', gap: '.5rem' }}>
                      <button className="knop knop-primair knop-klein" onClick={() => slaReactieOp(idee._id)}>Opslaan</button>
                      <button className="knop knop-secondair knop-klein" onClick={() => setOpenIdee(null)}>Annuleren</button>
                    </div>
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
