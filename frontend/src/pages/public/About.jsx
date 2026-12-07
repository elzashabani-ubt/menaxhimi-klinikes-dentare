const features = [
  { icon: '🏅', title: 'Ekspertë të certifikuar', text: 'Dentistë shumë të kualifikuar' },
  { icon: '💙', title: 'Kujdes pa dhimbje', text: 'Metoda të buta dhe moderne' },
  { icon: '💻', title: 'Teknologji e fundit', text: 'Pajisje digjitale' },
  { icon: '💶', title: 'Çmime të drejta', text: 'Vlerësime transparente' },
];

export default function About() {
  return (
    <section className="section about">
      <div className="about-grid">
        <div className="about-img">🦷</div>
        <div>
          <p className="eyebrow">RRETH NESH</p>
          <h2>Një klinikë e ndërtuar rreth <span className="accent">teje</span></h2>
          <p className="sub left">
            Nga pastrimet rutinë deri te procedurat e avancuara, ekipi ynë i dentistëve me përvojë përdor pajisje moderne
            në një ambient të qetë dhe mikpritës.
          </p>
          <div className="feature-grid">
            {features.map((f) => (
              <div className="site-card" key={f.title}>
                <div className="icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
