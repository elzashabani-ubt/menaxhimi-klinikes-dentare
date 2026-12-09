import { useSite } from '../../context/SiteContext.jsx';
import StatsStrip from '../../components/StatsStrip.jsx';
import TeamSection from '../../components/TeamSection.jsx';
import Reveal from '../../components/Reveal.jsx';

const features = [
  { icon: '🏅', title: 'Ekspertë të certifikuar', text: 'Dentistë shumë të kualifikuar' },
  { icon: '💙', title: 'Kujdes pa dhimbje', text: 'Metoda të buta dhe moderne' },
  { icon: '💻', title: 'Teknologji e fundit', text: 'Pajisje digjitale' },
  { icon: '💶', title: 'Çmime të drejta', text: 'Vlerësime transparente' },
];

export default function About() {
  const { settings: s } = useSite();
  return (
    <>
      <section className="section about">
        <div className="about-grid">
          <Reveal>
            <div className="about-img">
              🦷
              {s.about_image && <img src={s.about_image} alt={s.clinic_name} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div>
              <p className="eyebrow">RRETH NESH</p>
              <h2>{s.about_title}</h2>
              <p className="sub left pre">{s.about_text}</p>
              <div className="feature-grid">
                {features.map((f) => (
                  <div className="site-card" key={f.title}>
                    <div className="icon">{f.icon}</div><h4>{f.title}</h4><p>{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <StatsStrip />
      <TeamSection alt />
    </>
  );
}