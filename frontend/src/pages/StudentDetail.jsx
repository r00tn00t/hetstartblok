import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { magBewerken, magVerwijderen, magZwemkaart } from '../utils/rollen';

const fmt = (d) => d ? new Date(d).toLocaleDateString('nl-NL') : '-';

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
        <div className="sectie-titel">
          <h2>Digitale zwemkaart</h2>
        </div>
        {student.zwemkaart.length === 0 ? <p className="melding">Nog geen onderdelen toegevoegd</p> : (
          <div className="zwemkaart-wrap">
            <table className="zwemkaart-tabel">
              <thead>
                <tr>
                  <th>Onderdeel</th>
                  <th>Status</th>
                  <th>Opmerking</th>
                  {kanVerwijderen && <th style={{ width: 90 }}></th>}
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
