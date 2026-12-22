import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

const fmt = (d) => new Date(d).toLocaleString('nl-NL', { dateStyle: 'short', timeStyle: 'short' });

export default function Berichten() {
  const { user } = useAuth();
  const kanBroadcast = ['coordinator', 'directie'].includes(user.rol);
  const [tab, setTab] = useState('inbox');
  const [berichten, setBerichten] = useState([]);
  const [gebruikers, setGebruikers] = useState([]);
  const [laden, setLaden] = useState(false);
  const [toonForm, setToonForm] = useState(false);
  const [form, setForm] = useState({ onderwerp: '', inhoud: '', aan: '', locatie: '' });
  const [verzenden, setVerzenden] = useState(false);
  const [openBericht, setOpenBericht] = useState(null);
  const [fout, setFout] = useState('');

  const haalBerichten = useCallback(async () => {
    setLaden(true);
    try {
      const { data } = await apiClient.get(`/berichten/${tab}`);
      setBerichten(data);
    } catch { setFout('Fout bij ophalen berichten'); }
    finally { setLaden(false); }
  }, [tab]);

  useEffect(() => { haalBerichten(); }, [haalBerichten]);

  useEffect(() => {
    apiClient.get('/users').then(({ data }) => setGebruikers(data)).catch(() => {});
  }, []);

  const stuur = async (e) => {
    e.preventDefault();
    setVerzenden(true);
    try {
      await apiClient.post('/berichten', { ...form, aan: form.aan || null });
      setForm({ onderwerp: '', inhoud: '', aan: '', locatie: '' });
      setToonForm(false);
      setTab('verzonden');
      await haalBerichten();
    } catch (err) { setFout(err.response?.data?.message || 'Fout bij verzenden'); }
    finally { setVerzenden(false); }
  };

  const markeerGelezen = async (id) => {
    try { await apiClient.patch(`/berichten/${id}/gelezen`); }
    catch { /* stil */ }
  };

  const openBerichten = (b) => {
    setOpenBericht(b._id === openBericht ? null : b._id);
    if (!b.gelezen?.includes(user._id) && tab === 'inbox') markeerGelezen(b._id);
  };

  const verwijder = async (id) => {
    try { await apiClient.delete(`/berichten/${id}`); await haalBerichten(); }
    catch { setFout('Fout bij verwijderen'); }
  };

  const ongelezen = berichten.filter(b => !b.gelezen?.includes(user._id)).length;

  return (
    <div className="pagina-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Berichten</h1>
          {tab === 'inbox' && ongelezen > 0 && (
            <p className="tekst-klein" style={{ marginTop: 4, color: 'var(--accent)', fontWeight: 600 }}>{ongelezen} ongelezen</p>
          )}
        </div>
        <button className="knop knop-primair" onClick={() => setToonForm(!toonForm)}>
          {toonForm ? '✕ Annuleren' : '✉ Nieuw bericht'}
        </button>
      </div>

      {/* Nieuw bericht formulier */}
      {toonForm && (
        <div className="kaart" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <h2 style={{ marginBottom: '1rem' }}>Nieuw bericht</h2>
          <form onSubmit={stuur}>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Aan</label>
              <select className="invoer" style={{ width: '100%' }} value={form.aan} onChange={e => setForm(f => ({ ...f, aan: e.target.value }))}>
                <option value="">Broadcast (iedereen op locatie)</option>
                {gebruikers.map(u => u._id !== user._id && (
                  <option key={u._id} value={u._id}>{u.naam} ({u.rol})</option>
                ))}
              </select>
            </div>
            {!form.aan && kanBroadcast && (
              <div style={{ marginBottom: '.75rem' }}>
                <label className="invoer-label">Locatie (leeg = platform-breed)</label>
                <input className="invoer" style={{ width: '100%' }} value={form.locatie} onChange={e => setForm(f => ({ ...f, locatie: e.target.value }))} placeholder={user.locatie || ''} />
              </div>
            )}
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Onderwerp *</label>
              <input className="invoer" style={{ width: '100%' }} value={form.onderwerp} onChange={e => setForm(f => ({ ...f, onderwerp: e.target.value }))} required maxLength={120} />
            </div>
            <div style={{ marginBottom: '.75rem' }}>
              <label className="invoer-label">Bericht *</label>
              <textarea className="invoer" style={{ width: '100%', minHeight: 100, resize: 'vertical' }} value={form.inhoud} onChange={e => setForm(f => ({ ...f, inhoud: e.target.value }))} required maxLength={5000} />
            </div>
            <button className="knop knop-primair" type="submit" disabled={verzenden}>{verzenden ? 'Bezig…' : 'Versturen'}</button>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: '1.25rem', gap: '0' }}>
        {[
          { id: 'inbox', label: 'Inbox' },
          { id: 'verzonden', label: 'Verzonden' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '8px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14, borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent', color: tab === t.id ? 'var(--accent)' : 'var(--tekst-zacht)', marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      {fout && <div className="melding-fout">{fout}</div>}

      {laden ? <p className="tekst-klein">Laden…</p> : berichten.length === 0 ? (
        <div className="kaart" style={{ textAlign: 'center', padding: '2.5rem', cursor: 'default' }}>
          <div style={{ fontSize: 48, marginBottom: '.5rem' }}>✉</div>
          <p style={{ color: 'var(--tekst-zacht)', margin: 0 }}>Geen berichten.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {berichten.map(b => {
            const isOpen = openBericht === b._id;
            const isOngelezen = tab === 'inbox' && !b.gelezen?.includes(user._id);
            return (
              <div key={b._id} className="kaart" style={{ cursor: 'pointer', borderLeft: `3px solid ${isOngelezen ? 'var(--accent)' : 'var(--border)'}` }} onClick={() => openBerichten(b)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.5rem' }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: isOngelezen ? 800 : 600 }}>{b.onderwerp}</span>
                    <span className="tekst-klein" style={{ marginLeft: 10 }}>
                      {tab === 'inbox' ? `Van: ${b.van?.naam}` : `Aan: ${b.aan?.naam || 'Broadcast'}`}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
                    <span className="tekst-klein">{fmt(b.createdAt)}</span>
                    <button className="knop knop-gevaar knop-klein" onClick={e => { e.stopPropagation(); verwijder(b._id); }}>✕</button>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 6, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                    {b.inhoud}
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
