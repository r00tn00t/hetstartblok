import { useEffect, useState } from 'react';
import apiClient from '../api/axios';
import { ROL_LABEL, LOCATIES } from '../utils/rollen';

function GebruikersBeheer() {
  const [gebruikers, setGebruikers] = useState([]);
  const [studenten, setStudenten] = useState([]);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const [melding, setMelding] = useState('');
  const [bewerkenId, setBewerkenId] = useState(null);
  const [bewerkForm, setBewerkForm] = useState({});
  const [bevestigVerwijderId, setBevestigVerwijderId] = useState(null);
  const [bezigGoedkeuren, setBezigGoedkeuren] = useState(null);

  const goedkeuren = async (id) => {
    setBezigGoedkeuren(id);
    try {
      const { data } = await apiClient.patch(`/users/${id}/goedkeuren`);
      setGebruikers(gs => gs.map(g => g._id === id ? data : g));
      setMelding('Account goedgekeurd');
    } catch (err) { setFout(err.response?.data?.message || 'Goedkeuren mislukt'); }
    finally { setBezigGoedkeuren(null); }
  };

  useEffect(() => {
    Promise.all([apiClient.get('/users'), apiClient.get('/students')])
      .then(([u, s]) => { setGebruikers(u.data); setStudenten(s.data); })
      .catch(err => setFout(err.response?.data?.message || 'Kon gebruikers niet ophalen'))
      .finally(() => setLaden(false));
  }, []);

  const startBewerken = (g) => {
    setBewerkenId(g._id);
    setBewerkForm({ rol: g.rol, locatie: g.locatie || '', kind: g.kind?._id || g.kind || '', toegewezenLeerlingen: (g.toegewezenLeerlingen || []).map(l => l._id || l) });
  };

  const annuleer = () => { setBewerkenId(null); setBewerkForm({}); };

  const slaOp = async (id) => {
    setFout(''); setMelding('');
    try {
      const { data } = await apiClient.put(`/users/${id}`, bewerkForm);
      setGebruikers(gs => gs.map(g => g._id === id ? data : g));
      setMelding('Gebruiker bijgewerkt');
      setBewerkenId(null);
    } catch (err) { setFout(err.response?.data?.message || 'Opslaan mislukt'); }
  };

  const verwijder = async (id) => {
    setFout(''); setMelding('');
    try {
      await apiClient.delete(`/users/${id}`);
      setGebruikers(gs => gs.filter(g => g._id !== id));
      setMelding('Gebruiker verwijderd');
    } catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); }
    finally { setBevestigVerwijderId(null); }
  };

  const toggleLeerling = (sId) => {
    setBewerkForm(f => {
      const huidig = f.toegewezenLeerlingen || [];
      return { ...f, toegewezenLeerlingen: huidig.includes(sId) ? huidig.filter(x => x !== sId) : [...huidig, sId] };
    });
  };

  if (laden) return <p className="melding">Laden...</p>;

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>Gebruikersbeheer</h1>
        <span className="badge badge-grijs">{gebruikers.length} gebruikers</span>
      </div>
      {fout && <p className="melding melding-fout">{fout}</p>}
      {melding && <p className="melding melding-ok">{melding}</p>}

      {gebruikers.some(g => g.status === 'wacht_op_goedkeuring') && (
        <div style={{ background: 'var(--lichtoranje, #fff3e0)', border: '1px solid #ff9800', borderRadius: 8, padding: '16px 20px', marginBottom: 24 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Wacht op goedkeuring</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gebruikers.filter(g => g.status === 'wacht_op_goedkeuring').map(g => (
              <div key={g._id} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <strong>{g.naam}</strong>
                <span style={{ color: 'var(--text-licht)', fontSize: '0.88rem' }}>{g.email}</span>
                {g.locatie && <span className="badge badge-grijs">{g.locatie}</span>}
                <button
                  type="button"
                  className="btn btn-blauw btn-klein"
                  disabled={bezigGoedkeuren === g._id}
                  onClick={() => goedkeuren(g._id)}
                >
                  {bezigGoedkeuren === g._id ? 'Bezig...' : 'Goedkeuren'}
                </button>
                <button type="button" className="btn btn-gevaar btn-klein" onClick={() => setBevestigVerwijderId(g._id)}>Afwijzen</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="tabel-wrap">
        <table className="data-tabel">
          <thead>
            <tr>
              <th scope="col">Naam</th>
              <th scope="col">E-mail</th>
              <th scope="col">Rol</th>
              <th scope="col">Locatie</th>
              <th scope="col" style={{ width: 140 }}></th>
            </tr>
          </thead>
          <tbody>
            {gebruikers.map(g => (
              <tr key={g._id}>
                {bewerkenId === g._id ? (
                  <>
                    <td><strong>{g.naam}</strong></td>
                    <td style={{ color: 'var(--text-licht)', fontSize: '0.88rem' }}>{g.email}</td>
                    <td>
                      <select value={bewerkForm.rol} onChange={e => setBewerkForm(f => ({ ...f, rol: e.target.value }))}>
                        {Object.entries(ROL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td>
                      {bewerkForm.rol === 'coordinator' ? (
                        <select value={bewerkForm.locatie} onChange={e => setBewerkForm(f => ({ ...f, locatie: e.target.value }))}>
                          <option value="">— kies locatie —</option>
                          {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                      ) : <span style={{ color: 'var(--text-licht)', fontSize: '0.88rem' }}>n.v.t.</span>}
                    </td>
                    <td>
                      <div className="knoppenrij">
                        <button type="button" className="btn btn-blauw btn-klein" onClick={() => slaOp(g._id)}>Opslaan</button>
                        <button type="button" className="btn btn-ghost btn-klein" onClick={annuleer}>Annuleer</button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td><strong>{g.naam}</strong></td>
                    <td style={{ color: 'var(--text-licht)', fontSize: '0.88rem' }}>{g.email}</td>
                    <td>
                      <span className={`badge badge-${g.rol === 'directie' ? 'blauw' : g.rol === 'coordinator' ? 'oranje' : 'grijs'}`}>{ROL_LABEL[g.rol] || g.rol}</span>
                      {g.status === 'wacht_op_goedkeuring' && <span className="badge badge-oranje" style={{ marginLeft: 6 }}>wacht</span>}
                    </td>
                    <td>{g.locatie || <span style={{ color: 'var(--text-licht)' }}>—</span>}</td>
                    <td>
                      <div className="knoppenrij">
                        <button type="button" className="btn btn-ghost btn-klein" onClick={() => startBewerken(g)}>Bewerken</button>
                        <button type="button" className="btn btn-gevaar btn-klein" onClick={() => setBevestigVerwijderId(g._id)}>Verwijder</button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {bewerkenId && bewerkForm.rol === 'vrijwilliger' && (
        <div className="profiel-sectie" style={{ marginTop: 20 }}>
          <h2>Toegewezen leerlingen — {gebruikers.find(g => g._id === bewerkenId)?.naam}</h2>
          {studenten.length === 0 ? <p className="melding">Geen leerlingen beschikbaar</p> : (
            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
              {studenten.map(s => {
                const aangevinkt = (bewerkForm.toegewezenLeerlingen || []).includes(s._id);
                return (
                  <li key={s._id}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 6, border: `1px solid ${aangevinkt ? 'var(--primair)' : 'var(--border)'}`, background: aangevinkt ? 'var(--lichtblauw)' : 'var(--bg-kaart)', cursor: 'pointer', fontSize: '0.9rem' }}>
                      <input type="checkbox" checked={aangevinkt} onChange={() => toggleLeerling(s._id)} style={{ accentColor: 'var(--primair)' }} />
                      {s.naam}{s.locatie ? ` · ${s.locatie}` : ''}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-blauw btn-klein" onClick={() => slaOp(bewerkenId)}>Opslaan toewijzingen</button>
          </div>
        </div>
      )}

      {bewerkenId && bewerkForm.rol === 'ouder' && (
        <div className="profiel-sectie" style={{ marginTop: 20 }}>
          <h2>Kind koppelen — {gebruikers.find(g => g._id === bewerkenId)?.naam}</h2>
          <select value={bewerkForm.kind} onChange={e => setBewerkForm(f => ({ ...f, kind: e.target.value }))} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid var(--border)', font: 'inherit' }}>
            <option value="">— kies leerling —</option>
            {studenten.map(s => <option key={s._id} value={s._id}>{s.naam}{s.locatie ? ` · ${s.locatie}` : ''}</option>)}
          </select>
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-blauw btn-klein" onClick={() => slaOp(bewerkenId)}>Opslaan</button>
          </div>
        </div>
      )}

      {bevestigVerwijderId && (
        <div className="bevestig-overlay">
          <div className="bevestig-kaart">
            <p>Weet je zeker dat je <strong>{gebruikers.find(g => g._id === bevestigVerwijderId)?.naam}</strong> wilt verwijderen?</p>
            <div className="knoppenrij">
              <button type="button" className="btn btn-ghost" onClick={() => setBevestigVerwijderId(null)}>Annuleren</button>
              <button type="button" className="btn btn-gevaar" onClick={() => verwijder(bevestigVerwijderId)}>Verwijderen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GebruikersBeheer;
