import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtMoney } from '../utils.js';

export default function ServiceCard({ s }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const book = () => {
    const target = `/app/appointments?service=${s.id}`;
    if (user) navigate(target);
    else navigate('/login', { state: { from: target } });
  };

  return (
    <div className="site-card service">
      <div className="service-top">
        <div className="icon">{s.icon || '🦷'}</div>
        <span className="chip">⏱ {s.duration_min} min</span>
      </div>
      <h4>{s.name}</h4>
      <p>{s.description}</p>
      <div className="service-bottom">
        <div className="price">{fmtMoney(s.price)} <small>/ vizitë</small></div>
        <button onClick={book}>Rezervo</button>
      </div>
    </div>
  );
}