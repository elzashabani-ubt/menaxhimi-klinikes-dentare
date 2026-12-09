import { useEffect, useState } from 'react';
import { publicApi } from '../api/services.js';
import Reveal from './Reveal.jsx';

const initials = (name) => name.replace(/^Dr\.?\s*/i, '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export default function TeamSection({ alt = false }) {
  const [team, setTeam] = useState([]);
  useEffect(() => { publicApi.team().then(setTeam).catch(() => {}); }, []);
  if (team.length === 0) return null;

  return (
    <section className={`section ${alt ? 'alt' : ''}`}>
      <p className="eyebrow">EKIPI YNË</p>
      <h2>Njihuni me dentistët tanë</h2>
      <div className="cards">
        {team.map((d, i) => (
          <Reveal key={d.id} delay={i * 80}>
            <div className="site-card team-card">
              <div className="avatar-lg">
                {initials(d.full_name)}
                {d.photo_url && <img src={d.photo_url} alt={d.full_name} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
              </div>
              <h4>{d.full_name}</h4>
              {d.specialty && <span className="chip">{d.specialty}</span>}
              {d.bio && <p>{d.bio}</p>}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}