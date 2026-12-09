import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { serviceApi } from '../../api/services.js';
import ServiceCard from '../../components/ServiceCard.jsx';
import Reveal from '../../components/Reveal.jsx';

export default function PublicServices() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('name');

  useEffect(() => { serviceApi.list().then(setServices).catch((e) => setError(e.message)); }, []);

  const shown = services
    .filter((s) => `${s.name} ${s.description || ''}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'price' ? a.price - b.price : sort === 'duration' ? a.duration_min - b.duration_min : a.name.localeCompare(b.name)));

  return (
    <>
      <section className="page-head">
        <p className="eyebrow">SHËRBIMET TONA</p>
        <h1>Trajtime për çdo nevojë dentare</h1>
        <p className="sub">Çmime të qarta dhe kohëzgjatje të dukshme para se të rezervosh.</p>
      </section>

      <section className="section tight">
        <div className="filter-bar">
          <input placeholder="🔍 Kërko shërbim..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Rendit: Emri</option>
            <option value="price">Rendit: Çmimi (nga më i ulëti)</option>
            <option value="duration">Rendit: Kohëzgjatja</option>
          </select>
        </div>

        {error && <p className="error">{error}</p>}
        <div className="cards">
          {shown.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 70}><ServiceCard s={s} /></Reveal>)}
        </div>
        {!error && shown.length === 0 && <p className="muted" style={{ marginTop: 30 }}>Nuk u gjet asnjë shërbim.</p>}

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