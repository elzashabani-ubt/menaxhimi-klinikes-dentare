import { useState } from 'react';
import { contactApi } from '../../api/services.js';
import { useSite } from '../../context/SiteContext.jsx';

export default function Contact() {
  const { settings: s } = useSite();
  const empty = { name: '', email: '', subject: '', message: '' };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  const info = [
    { icon: '📍', title: 'Vizitoni', text: s.address },
    { icon: '📞', title: 'Telefononi', text: s.phone },
    { icon: '✉️', title: 'Email', text: s.email },
    { icon: '🕘', title: 'Orari', text: s.hours },
  ];

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await contactApi.send(form);
      setForm(empty);
      setError('');
      setOk(true);
    } catch (err) { setOk(false); setError(err.message); }
    setBusy(false);
  };

  return (
    <>
      <section className="page-head">
        <p className="eyebrow">KONTAKTI</p>
        <h1>Na kontaktoni</h1>
        <p className="sub">Kemi kënaqësi të përgjigjemi për çdo pyetje.</p>
      </section>

      <section className="section tight contact-grid">
        <div className="info-col">
          {info.map((i) => (
            <div className="site-card info" key={i.title}>
              <div className="icon">{i.icon}</div>
              <div><h4>{i.title}</h4><p>{i.text}</p></div>
            </div>
          ))}
        </div>
        <form className="site-card contact-form" onSubmit={submit}>
          <h3>Na dërgo një mesazh</h3>
          {error && <p className="error">{error}</p>}
          {ok && <p className="success">Mesazhi u dërgua. Do t'ju përgjigjemi sa më shpejt.</p>}
          <div className="two-cols">
            <label className="field"><span>Emri</span><input value={form.name} onChange={set('name')} required /></label>
            <label className="field"><span>Email</span><input type="email" value={form.email} onChange={set('email')} required /></label>
          </div>
          <label className="field"><span>Subjekti</span><input value={form.subject} onChange={set('subject')} required /></label>
          <label className="field"><span>Mesazhi</span><textarea rows="5" value={form.message} onChange={set('message')} required /></label>
          <button type="submit" disabled={busy}>{busy ? 'Duke dërguar...' : '✈ Dërgo mesazhin'}</button>
        </form>
      </section>

      <section className="map-wrap">
        <iframe title="Harta" loading="lazy"
          src={`https://www.google.com/maps?q=${encodeURIComponent(s.map_query || s.address)}&output=embed`} />
      </section>
    </>
  );
}