import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reviewApi } from '../../api/services.js';

const services = [
  { icon: '✧', title: 'Kontroll & konsultë', text: 'Kontroll i plotë dhe plan trajtimi i përshtatur për ty.' },
  { icon: '◈', title: 'Estetikë dentare', text: 'Përmirëso pamjen e buzëqeshjes me trajtime estetike.' },
  { icon: '⌁', title: 'Implantologji', text: 'Zgjidhje moderne për zëvendësimin e dhëmbëve.' },
  { icon: '✳', title: 'Ortodonci', text: 'Dhëmbë të drejtë dhe kafshim i harmonizuar.' },
];
const benefits = [
  ['01', 'Përkujdesje personale', 'Çdo pacient trajtohet me vëmendje dhe plan individual.'],
  ['02', 'Teknologji moderne', 'Pajisje bashkëkohore për diagnostikim dhe trajtim të saktë.'],
  ['03', 'Ambient i qetë', 'Kujdesemi që çdo vizitë të jetë sa më komode.'],
];
const faqs = [
  ['Si mund të rezervoj një termin?', 'Kliko te “Rezervo termin”, krijo llogarinë dhe zgjidh shërbimin, dentistin dhe kohën e përshtatshme.'],
  ['A mund t’i shoh çmimet e shërbimeve?', 'Po. Në faqen Shërbimet mund të shohësh trajtimet dhe çmimet e publikuara nga klinika.'],
  ['Si mund ta anuloj terminin?', 'Hyr në llogarinë tënde dhe hap listën “Terminet e mia” për të menaxhuar rezervimin.'],
];

export default function Home() {
  const [reviews, setReviews] = useState([]);
  const [activeFaq, setActiveFaq] = useState(0);
  useEffect(() => { reviewApi.publicList().then(setReviews).catch(() => {}); }, []);
  return <>
    <section className="hero hero-premium"><div className="hero-content">
      <div className="hero-kicker"><span /> KLINIKË DENTARE · PODUJEVË</div>
      <h1>Buzëqeshja jote<br />meriton <em>kujdesin më të mirë.</em></h1>
      <p>Kombinojmë përvojën profesionale me teknologjinë moderne për kujdes dentar të sigurt, të rehatshëm dhe të personalizuar.</p>
      <div className="hero-cta"><Link to="/signup" className="btn btn-large">Rezervo një termin ↗</Link><Link to="/services" className="hero-text-link">Shiko shërbimet <span>→</span></Link></div>
      <div className="hero-proof"><div className="proof-avatars"><span>☺</span><span>✦</span><span>♡</span></div><div><b>Kujdes me përkushtim</b><small>Çdo buzëqeshje ka rëndësi</small></div></div>
    </div><div className="hero-visual"><div className="hero-photo" role="img" aria-label="Ambient modern i klinikës dentare"/><div className="floating-note"><span>✦</span><div><b>Kujdes i personalizuar</b><small>Ti je prioriteti ynë</small></div></div><div className="hero-stamp">YOUR<br/><b>SMILE</b><br/>MATTERS</div></div>
    <div className="hero-bottom-line"><span>01 / 03</span><span>KUJDES QË NDIHET. REZULTATE QË SHIHEN.</span><span>SCROLL ↓</span></div></section>

    <section className="trust-row"><div><b>✦</b><span><strong>Kujdes profesional</strong><small>Qasje e përkushtuar</small></span></div><div><b>◈</b><span><strong>Teknologji moderne</strong><small>Pajisje bashkëkohore</small></span></div><div><b>♡</b><span><strong>Komoditeti yt</strong><small>Ambient mikpritës</small></span></div><div><b>✓</b><span><strong>Transparencë</strong><small>Informacion i qartë</small></span></div></section>

    <section className="section home-services"><div className="section-heading"><div><p className="eyebrow">ÇFARË OFROJMË</p><h2>Kujdes i plotë për<br/><em>buzëqeshjen tënde.</em></h2></div><div><p className="sub left">Nga kontrollet rutinë deri te trajtimet estetike, këtu gjen kujdesin që të përshtatet.</p><Link to="/services" className="under-link">Të gjitha shërbimet ↗</Link></div></div>
      <div className="cards home-service-grid">{services.map((s, i) => <article className="home-service-card" key={s.title}><div className="service-number">0{i + 1}</div><div className="home-service-icon">{s.icon}</div><h3>{s.title}</h3><p>{s.text}</p><Link to="/services">Mëso më shumë ↗</Link></article>)}</div>
    </section>

    <section className="section about-band"><div className="about-band-image"><div className="image-caption"><b>KUJDES QË NGA HAPI I PARË</b><span>Një arsye më shumë për të buzëqeshur.</span></div></div><div className="about-band-copy"><p className="eyebrow">PSE DENTACARE?</p><h2>Jo vetëm trajtim.<br/><em>Një përvojë më e mirë.</em></h2><p className="sub left">Besojmë se kujdesi dentar fillon duke të dëgjuar. Prandaj krijojmë një plan të qartë dhe të përshtatur për nevojat e tua.</p><div className="benefit-list">{benefits.map(([n, title, text]) => <div key={n}><span>{n}</span><div><b>{title}</b><p>{text}</p></div></div>)}</div><Link to="/about" className="btn">Njih klinikën tonë ↗</Link></div></section>

    {reviews.length > 0 && <section className="section review-section"><p className="eyebrow">FJALËT TUAJA</p><h2>Buzëqeshje të kënaqura,<br/><em>besim i ndërtuar.</em></h2><p className="sub">Përvojat e pacientëve tanë na motivojnë çdo ditë.</p><div className="cards review-cards">{reviews.slice(0, 3).map((r) => <article className="review-card" key={r.id}><div className="stars">{'★'.repeat(r.rating)}</div><p>“{r.comment || 'Përvojë shumë e mirë!'}”</p><div className="review-author"><span>{(r.patient_name || 'P').charAt(0)}</span><div><b>{r.patient_name}</b><small>Pacient · {r.dentist_name}</small></div></div></article>)}</div></section>}

    <section className="section faq-section"><div><p className="eyebrow">PYETJE TË SHPESHTA</p><h2>Ke ndonjë<br/><em>pyetje?</em></h2><p className="sub left">Këtu janë disa përgjigje që mund të të ndihmojnë para vizitës.</p><Link to="/contact" className="under-link">Na pyet diçka tjetër ↗</Link></div><div className="faq-list">{faqs.map(([q, a], i) => <button className={`faq-item ${activeFaq === i ? 'active' : ''}`} key={q} onClick={() => setActiveFaq(activeFaq === i ? -1 : i)}><span className="faq-question"><b>{q}</b><i>{activeFaq === i ? '−' : '+'}</i></span>{activeFaq === i && <span className="faq-answer">{a}</span>}</button>)}</div></section>

    <section className="section final-cta"><div><p className="eyebrow">HAPI I RADHËS</p><h2>Koha për t’i dhënë<br/>prioritet <em>buzëqeshjes.</em></h2><p>Rezervo vizitën tënde online. Është më e lehtë se kurrë.</p><Link to="/signup" className="btn btn-large">Fillo tani ↗</Link></div><div className="cta-decoration">✳</div></section>
  </>;
}
