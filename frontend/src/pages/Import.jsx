import { useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';

function Import() {
  const [bestand, setBestand] = useState(null);
  const [bezig, setBezig] = useState(false);
  const [resultaat, setResultaat] = useState(null);
  const [fout, setFout] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bestand) return setFout('Kies eerst een bestand');
    setFout(''); setBezig(true); setResultaat(null);
    const form = new FormData();
    form.append('bestand', bestand);
    try {
      const { data } = await apiClient.post('/import/studenten', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResultaat(data);
    } catch (err) { setFout(err.response?.data?.message || 'Import mislukt'); }
    finally { setBezig(false); }
  };

  return (
    <div className="pagina" style={{ maxWidth: 560 }}>
      <div className="pagina-header">
        <h1>Leerlingen importeren</h1>
        <Link to="/" className="btn btn-ghost">Terug</Link>
      </div>

      <div className="profiel-sectie">
        <h2>Kolommen herkend uit je bestand</h2>
        <p style={{ color: 'var(--text-licht)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Upload een <strong>.xlsx</strong>, <strong>.xls</strong> of <strong>.csv</strong> bestand. De eerste rij moet kolomkoppen bevatten.<br />
          Herkende kolomnamen (ook in variaties):
        </p>
        <dl className="profiel-grid" style={{ marginTop: 10 }}>
          <dt>naam</dt><dd>Leerlingnaam (verplicht)</dd>
          <dt>geboortedatum</dt><dd>Geboortedatum</dd>
          <dt>locatie</dt><dd>Pijnacker, Rotterdam, etc.</dd>
          <dt>activiteit</dt><dd>zwemles, aquafit, etc.</dd>
          <dt>beperking</dt><dd>Diagnose / beperking</dd>
          <dt>niveau</dt><dd>Niveau / groep</dd>
          <dt>telefoon</dt><dd>Telefoonnummer contactpersoon</dd>
          <dt>email</dt><dd>E-mail contactpersoon</dd>
        </dl>
      </div>

      {fout && <p className="melding melding-fout">{fout}</p>}

      {resultaat ? (
        <div className="profiel-sectie">
          <h2>Resultaat</h2>
          <dl className="profiel-grid">
            <dt>Aangemaakt</dt><dd><span className="badge badge-groen">{resultaat.aangemaakt}</span></dd>
            <dt>Overgeslagen</dt><dd><span className="badge badge-grijs">{resultaat.overgeslagen}</span></dd>
            <dt>Fouten</dt><dd><span className="badge badge-oranje">{resultaat.fouten?.length || 0}</span></dd>
          </dl>
          {resultaat.fouten?.length > 0 && (
            <ul style={{ marginTop: 12, padding: '0 0 0 20px', fontSize: '0.88rem', color: 'var(--gevaar)' }}>
              {resultaat.fouten.map((f, i) => <li key={i}><strong>{f.naam}</strong>: {f.fout}</li>)}
            </ul>
          )}
          <div className="knoppenrij" style={{ marginTop: 16 }}>
            <Link to="/" className="btn btn-primair">Naar leerlingenlijst</Link>
            <button type="button" className="btn btn-ghost" onClick={() => { setResultaat(null); setBestand(null); }}>Nog een import</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="formulier">
          <label htmlFor="bestand">Bestand (.xlsx, .xls of .csv)</label>
          <input id="bestand" type="file" accept=".xlsx,.xls,.csv" onChange={e => setBestand(e.target.files[0])} required style={{ padding: '8px 0' }} />
          {bestand && <p style={{ color: 'var(--text-licht)', fontSize: '0.88rem' }}>{bestand.name} ({Math.round(bestand.size / 1024)} KB)</p>}
          <button type="submit" className="btn btn-primair" disabled={bezig || !bestand}>
            {bezig ? 'Importeren...' : 'Importeer leerlingen'}
          </button>
        </form>
      )}
    </div>
  );
}

export default Import;
