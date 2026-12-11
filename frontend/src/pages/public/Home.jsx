import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { equipmentApi, faqApi, reviewApi, serviceApi } from '../../api/services.js';
import { useSite } from '../../context/SiteContext.jsx';
import Reveal from '../../components/Reveal.jsx';
import StatsStrip from '../../components/StatsStrip.jsx';
import TeamSection from '../../components/TeamSection.jsx';
import ServiceCard from '../../components/ServiceCard.jsx';

const why = [
  { icon: '🏅', title: 'Ekspertë të certifikuar', text: 'Dentistë me përvojë dhe trajnim të vazhdueshëm.' },
  { icon: '💙', title: 'Kujdes pa dhimbje', text: 'Metoda të buta dhe anestezi moderne.' },
  { icon: '🕒', title: 'Orar fleksibël', text: 'Termine edhe në mbrëmje dhe të shtunave.' },
  { icon: '💶', title: 'Çmime transparente', text: 'E di koston para se të rezervosh.' },
];

const steps = [
  { n: 1, title: 'Regjistrohu', text: 'Krijo llogarinë tënde falas në pak sekonda.' },
  { n: 2, title: 'Zgjidh shërbimin', text: 'Shiko çmimet dhe kohëzgjatjen, pastaj rezervo.' },
  { n: 3, title: 'Vjen në klinikë', text: 'Ne të presim, ti merr trajtimin që të duhet.' },
];

export default function Home() {
  const { settings: s } = useSite();
  const [services, setServices] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    serviceApi.list().then((x) => setServices(x.slice(0, 8))).catch(() => {});
    equipmentApi.list().then(setEquipment).catch(() => {});
    reviewApi.publicList().then(setReviews).catch(() => {});
    faqApi.list().then(setFaqs).catch(() => {});
  }, []);

  return (
    <>
      <section className={`hero ${s.hero_image ? 'has-img' : ''}`}
        style={s.hero_image ? { backgroundImage: `linear-gradient(rgba(15,23,42,.55), rgba(15,23,42,.55)), url(${s.hero_image})` } : undefined}>
        <p className="eyebrow">{s.hero_eyebrow}</p>
        <h1 className="pre">{s.hero_title}</h1>
        <p className="hero-sub">{s.hero_subtitle}</p>
        <div className="hero-cta">
          <Link to="/services" className="btn">Rezervo termin</Link>
          <Link to="/about" className="btn-outline">Mëso më shumë</Link>
        </div>
      </section>

      <StatsStrip />

      <section className="section">
        <Reveal>
          <p className="eyebrow">PSE NE</p>
          <h2>Kujdes që mund t'i besosh</h2>
        </Reveal>
        <div className="cards four">
          {why.map((w, i) => (
            <Reveal key={w.title} delay={i * 80}>
              <div className="site-card"><div className="icon">{w.icon}</div><h4>{w.title}</h4><p>{w.text}</p></div>
            </Reveal>
          ))}
        </div>
      </section>

      {services.length > 0 && (
        <section className="section alt">
          <p className="eyebrow">SHËRBIMET TONA</p>
          <h2>Trajtimet më të kërkuara</h2>
          <div className="cards">
            {services.map((sv, i) => <Reveal key={sv.id} delay={i * 60}><ServiceCard s={sv} /></Reveal>)}
          </div>
          <p style={{ marginTop: 28 }}><Link to="/services" className="btn-outline">Të gjitha shërbimet →</Link></p>
        </section>
      )}

      {equipment.length > 0 && (
        <section className="section">
          <p className="eyebrow">TEKNOLOGJI MODERNE</p>
          <h2>Pajisje moderne për kujdes të saktë</h2>
          <p className="sub">Investojmë në makineritë më të reja që trajtimi të jetë më i shpejtë, më i sigurt dhe pa dhimbje.</p>
          <div className="cards four">
            {equipment.map((e, i) => (
              <Reveal key={e.id} delay={i * 80}>
                <div className="site-card photo">
                  <div className="photo-box">
                    {e.icon || '🦷'}
                    {e.image_url && <img src={e.image_url} alt={e.title} loading="lazy" onError={(ev) => { ev.currentTarget.style.display = 'none'; }} />}
                  </div>
                  <h4>{e.title}</h4>
                  <p>{e.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="section alt">
        <p className="eyebrow">SI FUNKSIONON</p>
        <h2>Rezervo në 3 hapa</h2>
        <div className="cards steps">
          {steps.map((st, i) => (
            <Reveal key={st.n} delay={i * 100}>
              <div className="step"><div className="step-n">{st.n}</div><h4>{st.title}</h4><p>{st.text}</p></div>
            </Reveal>
          ))}
        </div>
      </section>

      <TeamSection />

      {reviews.length > 0 && (
        <section className="section alt">
          <p className="eyebrow">VLERËSIMET</p>
          <h2>Çfarë thonë pacientët tanë</h2>
          <div className="cards">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={i * 60}>
                <div className="site-card">
                  <div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                  <p className="quote">“{r.comment || 'Përvojë shumë e mirë!'}”</p>
                  <small>{r.patient_name} · {r.dentist_name}</small>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="section">
          <p className="eyebrow">PYETJE TË SHPESHTA</p>
          <h2>Keni pyetje? Kemi përgjigje</h2>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.id} className="faq-item">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <section className="section cta-band">
        <h2>Gati për vizitën tënde?</h2>
        <p>Krijo një llogari dhe rezervo termin online për pak minuta.</p>
        <Link to="/signup" className="btn light">Regjistrohu falas</Link>
      </section>
    </>
  );
}