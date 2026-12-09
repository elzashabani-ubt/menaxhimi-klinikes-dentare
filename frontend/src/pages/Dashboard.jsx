import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import DonutChart from '../components/DonutChart.jsx';
import BarChart from '../components/BarChart.jsx';
import LineChart, { series } from '../components/LineChart.jsx';
import { STATUS, fmtDateTime, fmtMoney } from '../utils.js';

const MONTHS = ['Jan', 'Shk', 'Mar', 'Pri', 'Maj', 'Qer', 'Kor', 'Gus', 'Sht', 'Tet', 'Nën', 'Dhj'];

function lastTwelveMonths(monthly) {
  const map = Object.fromEntries(monthly.map((m) => [m.ym, m.count]));
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, value: map[key] || 0 };
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => dashboardApi.stats()
      .then((s) => { if (s) { setStats(s); setError(''); } })
      .catch((e) => setError(e.message));
    load();
    const timer = setInterval(load, 30000); // rifreskim live çdo 30 sekonda
    return () => clearInterval(timer);
  }, []);

  if (error && !stats) return <p className="error">{error}</p>;
  if (!stats) return <p>Duke ngarkuar...</p>;

  const t = stats.totals;
  const statusData = stats.status.map((s) => ({
    label: STATUS[s.status]?.label || s.status, value: s.count, color: STATUS[s.status]?.color,
  }));
  const serviceData = stats.services.map((r) => ({ label: r.name, value: r.count }));
  const isAdmin = user.role === 'admin';

  return (
    <>
      <div className="hero-banner">
        <small>{isAdmin ? '🛡 Administrator' : user.role}</small>
        <h2>Qendra e komandës së klinikës</h2>
        <p>Performanca live e pacientëve, terminëve, stafit dhe operacioneve.</p>
        <div className="hero-actions">
          {isAdmin && <Link to="/app/users">＋ Shto përdorues</Link>}
          {isAdmin && <Link to="/app/reports">📈 Raportet</Link>}
          {isAdmin && <Link to="/app/services">🦷 Shërbimet</Link>}
          <Link to="/app/appointments">📅 Terminet</Link>
          <Link to="/app/patients">🧑‍🤝‍🧑 Pacientët</Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat"><div><small>PACIENTË GJITHSEJ</small><b>{t.patients}</b></div><span>🧑‍🤝‍🧑</span></div>
        <div className="stat"><div><small>TERMINE</small><b>{t.appointments}</b><em>{t.today} sot</em></div><span>📅</span></div>
        {isAdmin && <div className="stat"><div><small>TË ARDHURA</small><b>{fmtMoney(stats.money.revenue)}</b><em>{fmtMoney(stats.money.expected)} të pritura</em></div><span>💶</span></div>}
        <div className="stat"><div><small>TRAJTIME</small><b>{stats.money.treatments}</b><em>{t.dentists} dentistë</em></div><span>🩺</span></div>
        <div className="stat"><div><small>STOK I ULËT</small><b className={t.low_stock ? 'warn' : ''}>{t.low_stock}</b><em>nga {t.inventory} artikuj</em></div><span>📦</span></div>
      </div>

      <div className="trend-grid">
        {isAdmin && <div className="card"><h4>Trendi i të ardhurave (€)</h4><LineChart data={series(stats.revenue)} /></div>}
        <div className="card"><h4>Rritja e pacientëve</h4><LineChart data={series(stats.growth, true)} /></div>
      </div>

      <div className="chart-grid">
        <div className="card"><h4>Statusi i termineve</h4><DonutChart data={statusData} /></div>
        <div className="card"><h4>Përzierja e trajtimeve</h4><DonutChart data={serviceData} /></div>
        <div className="card"><h4>Termine / muaj</h4><BarChart data={lastTwelveMonths(stats.monthly)} /></div>
      </div>

      {isAdmin && (
        <>
          <h4 className="section-title">Menaxho</h4>
          <div className="manage-grid">
            <Link to="/app/users" className="manage-card"><span>🪪</span><b>Përdoruesit dhe rolet</b><small>{t.staff} staf</small></Link>
            <Link to="/app/services" className="manage-card"><span>🦷</span><b>Shërbimet</b><small>{t.services} regjistra</small></Link>
            <Link to="/app/inventory" className="manage-card"><span>📦</span><b>Inventari</b><small>{t.inventory} regjistra</small></Link>
            <Link to="/app/reviews" className="manage-card"><span>⭐</span><b>Vlerësimet</b><small>{t.reviews} regjistra</small></Link>
            <Link to="/app/settings" className="manage-card"><span>⚙️</span><b>Cilësimet e faqes</b><small>Tekste, kontakt, orar</small></Link>
            <Link to="/app/messages" className="manage-card"><span>✉️</span><b>Mesazhet</b><small>{t.messages} mesazhe</small></Link>
          </div>
        </>
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Terminet e fundit</h4><Link className="btn-sm" to="/app/appointments">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Pacienti</th><th>Dentisti</th><th>Data</th><th>Statusi</th></tr></thead>
            <tbody>
              {stats.recent.map((a) => (
                <tr key={a.id}>
                  <td>{a.patient_name}</td><td>{a.dentist_name}</td><td>{fmtDateTime(a.appointment_date)}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label || a.status}</span></td>
                </tr>
              ))}
              {stats.recent.length === 0 && <tr><td colSpan="4" className="muted">Nuk ka termine ende</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
