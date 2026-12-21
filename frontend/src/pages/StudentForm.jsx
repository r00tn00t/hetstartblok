import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/useAuth';
import { LOCATIES, ACTIVITEITEN } from '../utils/rollen';

const LEEG = {
  naam: '', geboortedatum: '', beperking: '', medischeAandachtspunten: '',
  watWerktInWater: '', watWerktNietInWater: '', niveau: '',
  locatie: '', activiteit: '',
  heeftToevallen: false, toevallenToelichting: '',
  heeftAllergieën: false, allergieënToelichting: '',
  gebruiktMedicijnen: false, medicijnenToelichting: '',
  contactpersoon: { naam: '', relatie: '', telefoon: '', email: '' },
  zwemkaart: [],
};

function StudentForm() {
  const { id } = useParams();
  const isBewerken = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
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
        niveau: data.niveau || '', locatie: data.locatie || '', activiteit: data.activiteit || '',
        heeftToevallen: data.heeftToevallen || false, toevallenToelichting: data.toevallenToelichting || '',
        heeftAllergieën: data.heeftAllergieën || false, allergieënToelichting: data.allergieënToelichting || '',
        gebruiktMedicijnen: data.gebruiktMedicijnen || false, medicijnenToelichting: data.medicijnenToelichting || '',
        contactpersoon: { naam: data.contactpersoon?.naam || '', relatie: data.contactpersoon?.relatie || '', telefoon: data.contactpersoon?.telefoon || '', email: data.contactpersoon?.email || '' },
        zwemkaart: data.zwemkaart || [],
      }))
      .catch(err => setFout(err.response?.data?.message || 'Kon leerling niet ophalen'))
      .finally(() => setLaden(false));
  }, [id, isBewerken]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setBool = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.checked }));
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

  const isCoordinator = user?.rol === 'coordinator';

  return (
    <div className="formulier-pagina" style={{ maxWidth: 560 }}>
      <h1>{isBewerken ? 'Leerling bewerken' : 'Nieuwe leerling'}</h1>
      {fout && <p className="melding melding-fout">{fout}</p>}
      <form onSubmit={handleSubmit} className="formulier">

        <label htmlFor="naam">Naam *</label>
        <input id="naam" type="text" value={form.naam} onChange={set('naam')} required />

        <label htmlFor="geboortedatum">Geboortedatum *</label>
        <input id="geboortedatum" type="date" value={form.geboortedatum} onChange={set('geboortedatum')} required />

        <label htmlFor="locatie">Locatie *</label>
        <select id="locatie" value={form.locatie} onChange={set('locatie')} required disabled={isCoordinator}>
          <option value="">— kies locatie —</option>
          {LOCATIES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        {isCoordinator && <input type="hidden" value={user.locatie} name="locatie" />}

        <label htmlFor="activiteit">Activiteit</label>
        <select id="activiteit" value={form.activiteit} onChange={set('activiteit')}>
          <option value="">— kies activiteit —</option>
          {ACTIVITEITEN.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        <label htmlFor="beperking">Beperking / diagnose</label>
        <input id="beperking" type="text" value={form.beperking} onChange={set('beperking')} />

        <label htmlFor="niveau">Niveau</label>
        <input id="niveau" type="text" value={form.niveau} onChange={set('niveau')} />

        <label htmlFor="medisch">Medische aandachtspunten</label>
        <textarea id="medisch" value={form.medischeAandachtspunten} onChange={set('medischeAandachtspunten')} />

        <label htmlFor="watWerkt">Wat werkt wel in het water</label>
        <textarea id="watWerkt" value={form.watWerktInWater} onChange={set('watWerktInWater')} />

        <label htmlFor="watNiet">Wat werkt niet in het water</label>
        <textarea id="watNiet" value={form.watWerktNietInWater} onChange={set('watWerktNietInWater')} />

        <div className="formulier-sectie">
          <h2>Medische details</h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <input id="toevallen" type="checkbox" checked={form.heeftToevallen} onChange={setBool('heeftToevallen')} style={{ width: 'auto' }} />
            <label htmlFor="toevallen" style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: '0.95rem', color: 'var(--text)' }}>Heeft toevallen / epilepsie</label>
          </div>
          {form.heeftToevallen && (
            <>
              <label htmlFor="toevallenToel">Toelichting toevallen</label>
              <textarea id="toevallenToel" value={form.toevallenToelichting} onChange={set('toevallenToelichting')} />
            </>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <input id="allergieen" type="checkbox" checked={form.heeftAllergieën} onChange={setBool('heeftAllergieën')} style={{ width: 'auto' }} />
            <label htmlFor="allergieen" style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: '0.95rem', color: 'var(--text)' }}>Heeft allergieën</label>
          </div>
          {form.heeftAllergieën && (
            <>
              <label htmlFor="allergieenToel">Toelichting allergieën</label>
              <textarea id="allergieenToel" value={form.allergieënToelichting} onChange={set('allergieënToelichting')} />
            </>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <input id="medicijnen" type="checkbox" checked={form.gebruiktMedicijnen} onChange={setBool('gebruiktMedicijnen')} style={{ width: 'auto' }} />
            <label htmlFor="medicijnen" style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: '0.95rem', color: 'var(--text)' }}>Gebruikt medicijnen</label>
          </div>
          {form.gebruiktMedicijnen && (
            <>
              <label htmlFor="medicijnenToel">Toelichting medicijnen</label>
              <textarea id="medicijnenToel" value={form.medicijnenToelichting} onChange={set('medicijnenToelichting')} />
            </>
          )}
        </div>

        <div className="formulier-sectie">
          <h2>Contactpersoon</h2>
          <label htmlFor="cNaam">Naam</label><input id="cNaam" type="text" value={form.contactpersoon.naam} onChange={setContact('naam')} />
          <label htmlFor="cRelatie">Relatie (bijv. moeder, vader, begeleider)</label><input id="cRelatie" type="text" value={form.contactpersoon.relatie} onChange={setContact('relatie')} />
          <label htmlFor="cTel">Telefoon</label><input id="cTel" type="tel" value={form.contactpersoon.telefoon} onChange={setContact('telefoon')} />
          <label htmlFor="cEmail">E-mail</label><input id="cEmail" type="email" value={form.contactpersoon.email} onChange={setContact('email')} />
        </div>

        <div className="formulier-sectie">
          <h2>Digitale zwemkaart</h2>
          {form.zwemkaart.length === 0 ? <p className="melding">Nog geen onderdelen</p> : (
            <div className="zwemkaart-wrap">
              <table className="zwemkaart-tabel">
                <thead><tr><th scope="col">Onderdeel</th><th scope="col">Status</th><th scope="col">Opmerking</th><th scope="col"></th></tr></thead>
                <tbody>
                  {form.zwemkaart.map((item, i) => (
                    <tr key={item._id || i}>
                      <td><input type="text" value={item.onderdeel} onChange={e => wijzigOnderdeel(i, 'onderdeel', e.target.value)} /></td>
                      <td><select value={item.status} onChange={e => wijzigOnderdeel(i, 'status', e.target.value)}><option value="behaald">Behaald</option><option value="niet behaald">Niet behaald</option></select></td>
                      <td><input type="text" value={item.opmerking} onChange={e => wijzigOnderdeel(i, 'opmerking', e.target.value)} /></td>
                      <td><button type="button" className="btn btn-gevaar btn-klein" onClick={() => verwijderOnderdeel(i)}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="inline-formulier">
            <input type="text" placeholder="Nieuw onderdeel..." value={nieuwOnderdeel} onChange={e => setNieuwOnderdeel(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), voegOnderdeelToe())} />
            <button type="button" className="btn btn-secundair" onClick={voegOnderdeelToe}>Toevoegen</button>
          </div>
        </div>

        <button type="submit" className="btn btn-primair" disabled={bezig} style={{ marginTop: 24, padding: '13px' }}>
          {bezig ? 'Opslaan...' : isBewerken ? 'Wijzigingen opslaan' : 'Leerling aanmaken'}
        </button>
      </form>
    </div>
  );
}

export default StudentForm;
