import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';

const fmt = (d) => d ? new Date(d).toLocaleDateString('nl-NL') : '-';

function StudentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fout, setFout] = useState('');
  const [nieuwOnderdeel, setNieuwOnderdeel] = useState('');

  const magBewerken = user?.rol === 'hoofdtrainer' || user?.rol === 'coordinator';
  const magVerwijderen = user?.rol === 'coordinator';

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
    if (!window.confirm('Leerling verwijderen?')) return;
    try { await apiClient.delete(`/students/${id}`); navigate('/'); }
    catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); }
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
    if (!window.confirm(`"${item.onderdeel}" verwijderen?`)) return;
    try { const { data } = await apiClient.delete(`/students/${id}/zwemkaart/${item._id}`); setStudent(data); }
    catch (err) { setFout(err.response?.data?.message || 'Verwijderen mislukt'); }
  };

  if (laden) return <p className="melding">Laden...</p>;
  if (!student) return <p className="melding melding-fout">{fout}</p>;

  return (
    <div className="pagina">
      <div className="pagina-header">
        <h1>{student.naam}</h1>
        <div className="knoppenrij">
          {magBewerken && <Link to={`/leerlingen/${id}/bewerken`} className="btn btn-primair">Bewerken</Link>}
          {magVerwijderen && <button type="button" className="btn btn-gevaar" onClick={handleVerwijder}>Verwijderen</button>}
        </div>
      </div>
      {fout && <p className="melding melding-fout">{fout}</p>}

      <section className="profiel-sectie">
        <h2>Profiel</h2>
        <dl className="profiel-grid">
          <dt>Geboortedatum</dt><dd>{fmt(student.geboortedatum)}</dd>
          <dt>Beperking</dt><dd>{student.beperking || '-'}</dd>
          <dt>Niveau</dt><dd>{student.niveau || '-'}</dd>
          <dt>Medische aandachtspunten</dt><dd>{student.medischeAandachtspunten || '-'}</dd>
          <dt>Wat werkt wel in het water</dt><dd>{student.watWerktInWater || '-'}</dd>
          <dt>Wat werkt niet in het water</dt><dd>{student.watWerktNietInWater || '-'}</dd>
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

      <section className="profiel-sectie">
        <h2>Digitale zwemkaart</h2>
        {student.zwemkaart.length === 0 ? <p className="melding">Nog geen onderdelen</p> : (
          <table className="zwemkaart-tabel">
            <thead><tr><th>Onderdeel</th><th>Status</th><th>Opmerking</th>{magVerwijderen && <th></th>}</tr></thead>
            <tbody>
              {student.zwemkaart.map(item => (
                <tr key={item._id}>
                  <td>{item.onderdeel}</td>
                  <td>
                    {magBewerken
                      ? <select value={item.status} onChange={e => handleStatus(item, e.target.value)}><option value="behaald">Behaald</option><option value="niet behaald">Niet behaald</option></select>
                      : <span className={`badge badge-${item.status === 'behaald' ? 'groen' : 'grijs'}`}>{item.status}</span>}
                  </td>
                  <td>
                    {magBewerken
                      ? <input type="text" defaultValue={item.opmerking} onBlur={e => { if (e.target.value !== item.opmerking) handleOpmerking(item, e.target.value); }} />
                      : item.opmerking || '-'}
                  </td>
                  {magVerwijderen && <td><button type="button" className="btn btn-gevaar btn-klein" onClick={() => handleVerwijderItem(item)}>Verwijderen</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {magBewerken && (
          <form onSubmit={handleVoegToe} className="inline-formulier">
            <input type="text" placeholder="Naam nieuw onderdeel" value={nieuwOnderdeel} onChange={e => setNieuwOnderdeel(e.target.value)} />
            <button type="submit" className="btn btn-primair">Toevoegen</button>
          </form>
        )}
      </section>
    </div>
  );
}

export default StudentDetail;
