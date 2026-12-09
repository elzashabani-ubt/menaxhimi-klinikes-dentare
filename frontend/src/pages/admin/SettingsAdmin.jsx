import { useEffect, useState } from 'react';
import { settingsApi } from '../../api/services.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const GROUPS = [
  { title: '🏥 Identiteti', fields: [['clinic_name', 'Emri i klinikës'], ['tagline', 'Slogani']] },
  { title: '🌟 Seksioni kryesor (Hero)', fields: [
    ['hero_eyebrow', 'Titulli i vogël'], ['hero_title', 'Titulli kryesor', 'textarea'],
    ['hero_subtitle', 'Nëntitulli', 'textarea'], ['hero_image', 'Foto e sfondit (URL, opsionale)'],
  ] },
  { title: '📞 Kontakti dhe orari', fields: [
    ['phone', 'Telefoni (përdoret edhe për WhatsApp)'], ['email', 'Email'], ['address', 'Adresa'], ['hours', 'Orari'],
    ['map_query', 'Vendndodhja në hartë'], ['facebook_url', 'Facebook (URL)'], ['instagram_url', 'Instagram (URL)'],
  ] },
  { title: 'ℹ️ Rreth nesh', fields: [
    ['about_title', 'Titulli'], ['about_text', 'Teksti', 'textarea'], ['about_image', 'Foto (URL, opsionale)'],
  ] },
];

export default function SettingsAdmin() {
  const toast = useToast();
  const { reload } = useSite();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { settingsApi.get().then(setForm).catch((e) => setError(e.message)); }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await settingsApi.update(form);
      await reload();
      toast('Cilësimet u ruajtën. Faqja publike u përditësua.');
      setError('');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  if (!form) return error ? <p className="error">{error}</p> : <p>Duke ngarkuar...</p>;

  return (
    <>
      <h1>Cilësimet e faqes</h1>
      <p className="muted-l" style={{ marginTop: -8 }}>Çdo ndryshim këtu shfaqet menjëherë te faqja publike.</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={save}>
        {GROUPS.map((g) => (
          <div className="card" key={g.title}>
            <h4 style={{ marginBottom: 14 }}>{g.title}</h4>
            <div className="settings-grid">
              {g.fields.map(([key, label, type]) => (
                <label className="field" key={key}>
                  <span>{label}</span>
                  {type === 'textarea'
                    ? <textarea rows="3" value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                    : <input value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
                </label>
              ))}
            </div>
          </div>
        ))}
        <button type="submit" disabled={busy}>{busy ? 'Duke ruajtur...' : '💾 Ruaj ndryshimet'}</button>
      </form>
    </>
  );
}