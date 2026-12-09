import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import DonutChart from '../components/DonutChart.jsx';
import BarChart from '../components/BarChart.jsx';
import AreaChart from '../components/AreaChart.jsx';
import Icon from '../components/Icon.jsx';
import { STATUS, fmtDateTime, fmtMoney, isoDate, monthSeries } from '../utils.js';

const money0 = (v) => `€${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

// 12 muajt e fundit (nga muaji para 11 muajsh deri ne muajin aktual)
function twelveMonths() {
  const now = new Date();
  return [isoDate(new Date(now.getFullYear(), now.getMonth() - 11, 1)), isoDate(now)];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { dashboardApi.stats().then(setStats).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <div className="loading">Duke ngarkuar panelin...</div>;

  const t = stats.totals;
  const isAdmin = user.role === 'admin';
  const finance = t.revenue !== undefined;
  const [from, to] = twelveMonths();

  const statusData = stats.status.map((s) => ({ label: STATUS[s.status]?.label || s.status, value: s.count, color: STATUS[s.status]?.color }));
  const serviceData = stats.services.map((r) => ({ label: r.name, value: r.count }));
  const apptSeries = monthSeries(from, to, Object.fromEntries(stats.monthly.map((m) => [m.ym, m.count])));
  const revenueSeries = monthSeries(from, to, Object.fromEntries(stats.revenueMonthly.map((m) => [m.ym, m.total])));

  // rritja e pacienteve: shuma kumulative
  let running = stats.patientGrowth.before;
  const growthSeries = monthSeries(from, to, Object.fromEntries(stats.patientGrowth.monthly.map((m) => [m.ym, m.count])))
    .map((m) => { running += m.value; return { ...m, value: running }; });

  const upcoming = stats.status.filter((s) => ['pending', 'confirmed'].includes(s.status)).reduce((a, s) => a + s.count, 0);

  return (
    <>
      <div className="hero-banner">
        <div className="hero-text">
          <small><Icon name="shield" size={15} /> {isAdmin ? 'Administrator' : user.role === 'dentist' ? 'Dentist' : 'Recepsion'}</small>
          <h2>Qendra e komandës së klinikës</h2>
          <p>Performanca live e pacientëve, të ardhurave, stafit dhe operacioneve.</p>
          <div className="hero-actions">
            {isAdmin && <Link to="/app/users"><Icon name="userPlus" size={17} /> Shto përdorues</Link>}
            {isAdmin && <Link to="/app/reports"><Icon name="reports" size={17} /> Raportet</Link>}
            {isAdmin && <Link to="/app/services"><Icon name="tooth" size={17} /> Shërbimet</Link>}
            {!isAdmin && <Link to="/app/appointments"><Icon name="calendar" size={17} /> Terminet</Link>}
            {!isAdmin && <Link to="/app/patients"><Icon name="user" size={17} /> Pacientët</Link>}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><Icon name="tooth" size={150} /></div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div><small>PACIENTË GJITHSEJ</small><b>{t.patients}</b><em><Icon name="arrowUp" size={12} /> {t.active_patients} aktivë (6 muaj)</em></div>
          <span><Icon name="users" size={24} /></span>
        </div>
        <div className="stat">
          <div><small>TERMINE</small><b>{t.appointments}</b><em className="neutral">{t.today} sot</em></div>
          <span><Icon name="calendar" size={24} /></span>
        </div>
        {finance ? (
          <div className="stat">
            <div><small>TË ARDHURA</small><b>{fmtMoney(t.revenue)}</b><em className={t.due > 0 ? 'bad' : 'neutral'}>{fmtMoney(t.due)} borxh</em></div>
            <span><Icon name="euro" size={24} /></span>
          </div>
        ) : (
          <div className="stat">
            <div><small>TERMINE NË PRITJE</small><b>{upcoming}</b><em className="neutral">të pritura / konfirmuara</em></div>
            <span><Icon name="clock" size={24} /></span>
          </div>
        )}
        <div className="stat">
          <div><small>TRAJTIME</small><b>{t.treatments}</b><em className="neutral">{t.dentists} {t.dentists === 1 ? 'dentist' : 'dentistë'}</em></div>
          <span><Icon name="clipboard" size={24} /></span>
        </div>
      </div>

      {finance && t.low_stock > 0 && (
        <Link to="/app/inventory" className="alert-strip">
          <Icon name="alert" size={18} /> {t.low_stock} {t.low_stock === 1 ? 'artikull ka' : 'artikuj kanë'} stok të ulët. Shiko inventarin
        </Link>
      )}

      {finance && (
        <div className="trend-grid">
          <div className="card">
            <div className="card-head"><h4><Icon name="euro" size={18} /> Trendi i të ardhurave</h4><small className="muted-l">12 muajt e fundit</small></div>
            <AreaChart data={revenueSeries} format={money0} />
          </div>
          <div className="card">
            <div className="card-head"><h4><Icon name="users" size={18} /> Rritja e pacientëve</h4><small className="muted-l">gjithsej në kohë</small></div>
            <AreaChart data={growthSeries} color="#7c3aed" />
          </div>
        </div>
      )}

      <div className="chart-grid">
        <div className="card"><h4>Statusi i termineve</h4><DonutChart data={statusData} /></div>
        <div className="card"><h4>Përzierja e trajtimeve</h4><DonutChart data={serviceData} /></div>
        <div className="card"><h4>Termine / muaj</h4><BarChart data={apptSeries} /></div>
      </div>

      {isAdmin && (
        <>
          <h4 className="section-title">Menaxho</h4>
          <div className="manage-grid">
            <Link to="/app/users" className="manage-card"><span><Icon name="users" size={24} /></span><b>Përdoruesit dhe rolet</b><small>{t.staff} staf</small></Link>
            <Link to="/app/services" className="manage-card"><span><Icon name="tooth" size={24} /></span><b>Shërbimet</b><small>{t.services} regjistra</small></Link>
            <Link to="/app/invoices" className="manage-card"><span><Icon name="receipt" size={24} /></span><b>Faturat dhe pagesat</b><small>{fmtMoney(t.due)} të papaguara</small></Link>
            <Link to="/app/inventory" className="manage-card"><span><Icon name="box" size={24} /></span><b>Inventari</b><small>{t.inventory} regjistra</small></Link>
            <Link to="/app/reviews" className="manage-card"><span><Icon name="star" size={24} /></span><b>Vlerësimet</b><small>{t.reviews} regjistra</small></Link>
            <Link to="/app/settings" className="manage-card"><span><Icon name="settings" size={24} /></span><b>Cilësimet e faqes</b><small>Tekste, kontakt, orar</small></Link>
            <Link to="/app/messages" className="manage-card"><span><Icon name="mail" size={24} /></span><b>Mesazhet</b><small>{t.messages} mesazhe</small></Link>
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
                  <td><Link to={`/app/appointments/${a.id}`}><b>{a.patient_name}</b></Link></td><td>{a.dentist_name}</td><td>{fmtDateTime(a.appointment_date)}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label}</span></td>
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