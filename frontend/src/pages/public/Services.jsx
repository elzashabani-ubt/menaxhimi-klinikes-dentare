import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { serviceApi } from '../../api/services.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { fmtMoney } from '../../utils.js';

export default function PublicServices() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { serviceApi.list().then(setServices).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, []);
  const filteredServices = services.filter((s) => `${s.name} ${s.description || ''}`.toLowerCase().includes(query.toLowerCase().trim()));

  const book = (id) => {
    const target = `/app/appointments?service=${id}`;
    if (user) navigate(target);
    else navigate('/login', { state: { from: target } });
  };

  return (
    <>
      <section className="page-head">
        <p className="eyebrow">SHËRBIMET TONA</p>
        <h1>Trajtime për çdo nevojë dentare</h1>
        <p className="sub">Çmime të qarta dhe kohëzgjatje të dukshme para se të rezervosh.</p>
      </section>

      <section className="section tight">
        {error && <p className="error">{error}</p>}
        <div className="services-toolbar"><div><b>Gjej trajtimin e duhur</b><small>{services.length} shërbime të disponueshme</small></div><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kërko shërbim..." aria-label="Kërko shërbim" /></div>
        <div className="cards">
          {filteredServices.map((s) => (
            <div className="site-card service" key={s.id}>
              <div className="service-top">
                <div className="icon">{s.icon || '🦷'}</div>
                <span className="chip">⏱ {s.duration_min} min</span>
              </div>
              <h4>{s.name}</h4>
              <p>{s.description}</p>
              <div className="service-bottom">
                <div className="price">{fmtMoney(s.price)} <small>/ vizitë</small></div>
                <button onClick={() => book(s.id)}>Rezervo</button>
              </div>
            </div>
          ))}
        </div>
        {loading && <p className="muted">Duke ngarkuar shërbimet...</p>}
        {!loading && !error && filteredServices.length === 0 && <div className="empty-services"><span>⌕</span><b>Nuk u gjet asnjë shërbim</b><p>Provo të kërkosh me një fjalë tjetër.</p></div>}

        <div className="cost-band">
          <div>
            <h3>Nuk je i sigurt për koston?</h3>
            <p>Na shkruaj dhe do të të japim një vlerësim të qartë çmimi për çdo trajtim.</p>
          </div>
          <Link to="/contact" className="btn">Na kontakto</Link>
        </div>
      </section>
    </>
  );
}
