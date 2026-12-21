import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';

const LEEG = { naam: '', geboortedatum: '', beperking: '', medischeAandachtspunten: '', watWerktInWater: '', watWerktNietInWater: '', niveau: '', contactpersoon: { naam: '', relatie: '', telefoon: '', email: '' }, zwemkaart: [] };

function StudentForm() {
  const { id } = useParams();
  const isBewerken = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(LEEG);
  const [nieuwOnderdeel, setNieuwOnderdeel] = useState('');
  const [laden, setLaden] = useState(isBewerken);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');

  useEffect(() => {
    if (!isBewerken) return;
    apiClient.get(`/students/${id}`)
      .then(({ data }) => setForm({
        naam: data.naam || '', geboortedatum: data.geboortedatum ? new Date(data.geboortedatum).toISOString().slice(0, 10) : '',
        beperking: data.beperking || '', medischeAandachtspunten: data.medischeAandachtspunten || '',
        watWerktInWater: data.watWerktInWater || '', watWerktNietInWater: data.watWerktNietInWater || '',
        niveau: data.niveau || '', contactpersoon: { naam: data.contactpersoon?.naam || '', relatie: data.contactpersoon?.relatie || '', telefoon: data.contactpersoon?.telefoon || '', email: data.contactpersoon?.email || '' },
        zwemkaart: data.zwemkaart || [],
      }))
      .catch(err => setFout(err.response?.data?.message || 'Kon leerling niet ophalen'))
      .finally(() => setLaden(false));
  }, [id, isBewerken]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setContact = (k) => (e) => setForm(f => ({ ...f, contactpersoon: { ...f.contactpersoon, [k]: e.target.value } }));

  const voegOnderdeelToe = () => {
    if (!nieuwOnderdeel.trim()) return;
    setForm(f => ({ ...f, zwemkaart: [...f.zwemkaart, { onderdeel: nieuwOnderdeel.trim(), status: 'niet behaald', opmerking: '' }] }));
    setNieuwOnderdeel('');
  };

  const wijzigOnderdeel = (i, k, v) => setForm(f => { const zk = [...f.zwemkaart]; zk[i] = { ...zk[i], [k]: v }; return { ...f, zwemkaart: zk }; });
  const verwijderOnderdeel = (i) => setForm(f => ({ ...f, zwemkaart: f.zwemkaart.filter((_, j) => j !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setFout(''); setBezig(true);
    try {
      if (isBewerken) { await apiClient.put(`/students/${id}`, form); navigate(`/leerlingen/${id}`); }
      else { const { data } = await apiClient.post('/students', form); navigate(`/leerlingen/${data._id}`); }
    } catch (err) { setFout(err.response?.data?.message || 'Opslaan mislukt'); }
    finally { setBezig(false); }
  };

  if (laden) return <p className="melding">Laden...</p>;

  return (
    <div className="formulier-pagina">
      <h1>{isBewerken ? 'Leerling bewerken' : 'Nieuwe leerling'}</h1>
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">
        <label htmlFor="naam">Naam</label>
        <input id="naam" type="text" value={form.naam} onChange={set('naam')} required />
        <label htmlFor="geboortedatum">Geboortedatum</label>
        <input id="geboortedatum" type="date" value={form.geboortedatum} onChange={set('geboortedatum')} required />
        <label htmlFor="beperking">Beperking</label>
        <input id="beperking" type="text" value={form.beperking} onChange={set('beperking')} />
        <label htmlFor="niveau">Niveau</label>
        <input id="niveau" type="text" value={form.niveau} onChange={set('niveau')} />
        <label htmlFor="medisch">Medische aandachtspunten</label>
        <textarea id="medisch" value={form.medischeAandachtspunten} onChange={set('medischeAandachtspunten')} />
        <label htmlFor="watWerkt">Wat werkt wel in het water</label>
        <textarea id="watWerkt" value={form.watWerktInWater} onChange={set('watWerktInWater')} />
        <label htmlFor="watNiet">Wat werkt niet in het water</label>
        <textarea id="watNiet" value={form.watWerktNietInWater} onChange={set('watWerktNietInWater')} />

        <h2>Contactpersoon</h2>
        <label htmlFor="cNaam">Naam</label><input id="cNaam" type="text" value={form.contactpersoon.naam} onChange={setContact('naam')} />
        <label htmlFor="cRelatie">Relatie</label><input id="cRelatie" type="text" value={form.contactpersoon.relatie} onChange={setContact('relatie')} />
        <label htmlFor="cTel">Telefoon</label><input id="cTel" type="text" value={form.contactpersoon.telefoon} onChange={setContact('telefoon')} />
        <label htmlFor="cEmail">E-mail</label><input id="cEmail" type="email" value={form.contactpersoon.email} onChange={setContact('email')} />

        <h2>Digitale zwemkaart</h2>
        {form.zwemkaart.length === 0 ? <p className="melding">Nog geen onderdelen</p> : (
          <table className="zwemkaart-tabel">
            <thead><tr><th>Onderdeel</th><th>Status</th><th>Opmerking</th><th></th></tr></thead>
            <tbody>
              {form.zwemkaart.map((item, i) => (
                <tr key={item._id || i}>
                  <td><input type="text" value={item.onderdeel} onChange={e => wijzigOnderdeel(i, 'onderdeel', e.target.value)} /></td>
                  <td><select value={item.status} onChange={e => wijzigOnderdeel(i, 'status', e.target.value)}><option value="behaald">Behaald</option><option value="niet behaald">Niet behaald</option></select></td>
                  <td><input type="text" value={item.opmerking} onChange={e => wijzigOnderdeel(i, 'opmerking', e.target.value)} /></td>
                  <td><button type="button" className="btn btn-gevaar btn-klein" onClick={() => verwijderOnderdeel(i)}>Verwijderen</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="inline-formulier">
          <input type="text" placeholder="Naam nieuw onderdeel" value={nieuwOnderdeel} onChange={e => setNieuwOnderdeel(e.target.value)} />
          <button type="button" className="btn btn-secundair" onClick={voegOnderdeelToe}>Toevoegen</button>
        </div>

        <button type="submit" className="btn btn-primair" disabled={bezig}>{bezig ? 'Bezig...' : 'Opslaan'}</button>
      </form>
    </div>
  );
}

export default StudentForm;
