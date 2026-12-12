import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { appointmentApi, prescriptionApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS, fmtDateTime, fmtDate, isoDate } from '../utils.js';

const toDate = (s) => new Date(String(s).replace(' ', 'T'));
const byDate = (a, b) => String(a.appointment_date).localeCompare(String(b.appointment_date));

export default function DentistHome() {
  const { user } = useAuth();
  const [appts, setAppts] = useState(null);
  const [rx, setRx] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    appointmentApi.list().then(setAppts).catch((e) => setError(e.message));
    prescriptionApi.list().then(setRx).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await appointmentApi.setStatus(id, status); setError(''); load(); } catch (e) { setError(e.message); }
  };

  if (error && !appts) return <p className="error">{error}</p>;
  if (!appts) return <div className="loading">Duke ngarkuar...</div>;

  const now = new Date();
  const today = isoDate(now);
  const open = (a) => ['pending', 'confirmed'].includes(a.status);

  const todays = appts.filter((a) => String(a.appointment_date).startsWith(today)).sort(byDate);
  const upcoming = appts.filter((a) => open(a) && toDate(a.appointment_date) >= now).sort(byDate);
  const next = upcoming[0];
  const weekEnd = new Date(now.getTime() + 7 * 864e5);
  const thisWeek = upcoming.filter((a) => toDate(a.appointment_date) <= weekEnd);
  const done = appts.filter((a) => a.status === 'completed');
  const patientCount = new Set(appts.map((a) => a.patient_id)).size;

  return (
    <>
      <div className="hero-banner">
        <div className="hero-text">
          <small><Icon name="shield" size={15} /> Dentist</small>
          <h2>Mirësevjen, {user.full_name}</h2>
          <p>Terminet e tua të sotme, pacienti i radhës dhe recetat e fundit.</p>
          <div className="hero-actions">
            <Link to="/app/appointments"><Icon name="calendar" size={17} /> Terminet e mia</Link>
            <Link to="/app/prescriptions"><Icon name="clipboard" size={17} /> Shkruaj recetë</Link>
            <Link to="/app/patients"><Icon name="user" size={17} /> Pacientët</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><Icon name="tooth" size={150} /></div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="stat-grid">
        <div className="stat">
          <div><small>TERMINI I RADHËS</small>
            <b style={{ fontSize: 20 }}>{next ? fmtDateTime(next.appointment_date) : '—'}</b>
            <em className="neutral">{next ? `${next.patient_name} · ${next.service_name || 'Termin'}` : 'Asnjë termin i planifikuar'}</em></div>
          <span><Icon name="clock" size={24} /></span>
        </div>
        <div className="stat"><div><small>TERMINE SOT</small><b>{todays.length}</b><em className="neutral">{todays.filter((a) => a.status === 'completed').length} të përfunduara</em></div><span><Icon name="calendar" size={24} /></span></div>
        <div className="stat"><div><small>KËTË JAVË</small><b>{thisWeek.length}</b><em className="neutral">7 ditët e ardhshme</em></div><span><Icon name="clipboard" size={24} /></span></div>
        <div className="stat"><div><small>PACIENTË TË MIT</small><b>{patientCount}</b><em className="neutral">{done.length} vizita të kryera</em></div><span><Icon name="users" size={24} /></span></div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Terminet e sotme</h4><Link className="btn-sm" to="/app/appointments">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ora</th><th>Pacienti</th><th>Shërbimi</th><th>Statusi</th><th></th></tr></thead>
            <tbody>
              {todays.map((a) => (
                <tr key={a.id}>
                  <td>{fmtDateTime(a.appointment_date).split(', ')[1]}</td>
                  <td><Link to={`/app/appointments/${a.id}`}><b>{a.patient_name}</b></Link></td>
                  <td>{a.service_name || a.reason || '—'}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label}</span></td>
                  <td className="row-actions">
                    {open(a) && <button className="btn-sm" onClick={() => setStatus(a.id, 'completed')}>Përfundo</button>}
                    {open(a) && <button className="btn-sm" onClick={() => setStatus(a.id, 'no_show')}>Mungoi</button>}
                  </td>
                </tr>
              ))}
              {todays.length === 0 && <tr><td colSpan="5" className="muted">Nuk ke termine sot</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Terminet e ardhshme</h4></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Pacienti</th><th>Shërbimi</th><th>Statusi</th></tr></thead>
            <tbody>
              {upcoming.slice(0, 6).map((a) => (
                <tr key={a.id}>
                  <td>{fmtDateTime(a.appointment_date)}</td>
                  <td><Link to={`/app/appointments/${a.id}`}><b>{a.patient_name}</b></Link></td>
                  <td>{a.service_name || a.reason || '—'}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label}</span></td>
                </tr>
              ))}
              {upcoming.length === 0 && <tr><td colSpan="4" className="muted">Asnjë termin i ardhshëm</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Recetat e fundit</h4><Link className="btn-sm" to="/app/prescriptions">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Pacienti</th><th>Medikamenti</th><th>Dozimi</th></tr></thead>
            <tbody>
              {rx.slice(0, 4).map((r) => (
                <tr key={r.id}><td>{fmtDate(r.created_at)}</td><td><b>{r.patient_name}</b></td><td>{r.medication}</td><td>{r.dosage || '—'}</td></tr>
              ))}
              {rx.length === 0 && <tr><td colSpan="4" className="muted">Nuk ke shkruar receta ende</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}