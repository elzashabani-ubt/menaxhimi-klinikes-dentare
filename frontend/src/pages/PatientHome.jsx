import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { appointmentApi, invoiceApi, prescriptionApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS, fmtDateTime, fmtDate, fmtMoney } from '../utils.js';

const toDate = (s) => new Date(String(s).replace(' ', 'T'));

export default function PatientHome() {
  const { user } = useAuth();
  const [appts, setAppts] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [rx, setRx] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    appointmentApi.list().then(setAppts).catch((e) => setError(e.message));
    invoiceApi.list().then(setInvoices).catch(() => {});
    prescriptionApi.list().then(setRx).catch(() => {});
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!appts) return <div className="loading">Duke ngarkuar...</div>;

  const now = new Date();
  const upcoming = appts
    .filter((a) => ['pending', 'confirmed'].includes(a.status) && toDate(a.appointment_date) >= now)
    .sort((a, b) => toDate(a.appointment_date) - toDate(b.appointment_date));
  const next = upcoming[0];
  const history = appts.filter((a) => a.status === 'completed')
    .sort((a, b) => toDate(b.appointment_date) - toDate(a.appointment_date));
  const due = invoices
    .filter((i) => i.status !== 'paid')
    .reduce((s, i) => s + Number(i.amount || 0) - Number(i.paid_amount || 0), 0);

  return (
    <>
      <div className="hero-banner">
        <div className="hero-text">
          <small><Icon name="user" size={15} /> Pacient</small>
          <h2>Mirësevjen, {user.full_name.split(' ')[0]}</h2>
          <p>Shiko terminin e radhës, historikun e vizitave, recetat dhe faturat e tua.</p>
          <div className="hero-actions">
            <Link to="/app/appointments"><Icon name="calendar" size={17} /> Rezervo termin</Link>
            <Link to="/app/prescriptions"><Icon name="clipboard" size={17} /> Recetat</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><Icon name="tooth" size={150} /></div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div><small>TERMINI I RADHËS</small>
            <b style={{ fontSize: 20 }}>{next ? fmtDateTime(next.appointment_date) : '—'}</b>
            <em className="neutral">{next ? `${next.service_name || 'Termin'} · ${next.dentist_name}` : 'Nuk ke termin të planifikuar'}</em></div>
          <span><Icon name="calendar" size={24} /></span>
        </div>
        <div className="stat">
          <div><small>TERMINE TË ARDHSHME</small><b>{upcoming.length}</b><em className="neutral">në pritje / konfirmuar</em></div>
          <span><Icon name="clock" size={24} /></span>
        </div>
        <div className="stat">
          <div><small>VIZITA TË KRYERA</small><b>{history.length}</b><em className="neutral">gjithsej</em></div>
          <span><Icon name="clipboard" size={24} /></span>
        </div>
        <div className="stat">
          <div><small>BORXHI</small><b>{fmtMoney(due)}</b>
            <em className={due > 0 ? 'bad' : 'neutral'}>{due > 0 ? 'për t\'u paguar' : 'asnjë borxh'}</em></div>
          <span><Icon name="euro" size={24} /></span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Historiku i vizitave</h4><Link className="btn-sm" to="/app/appointments">Të gjitha terminet</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Shërbimi</th><th>Dentisti</th><th>Statusi</th></tr></thead>
            <tbody>
              {history.slice(0, 5).map((a) => (
                <tr key={a.id}>
                  <td><Link to={`/app/appointments/${a.id}`}>{fmtDateTime(a.appointment_date)}</Link></td>
                  <td><b>{a.service_name || a.reason || 'Termin'}</b></td>
                  <td>{a.dentist_name}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label}</span></td>
                </tr>
              ))}
              {history.length === 0 && <tr><td colSpan="4" className="muted">Nuk ke vizita të kryera ende</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Recetat e fundit</h4><Link className="btn-sm" to="/app/prescriptions">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Medikamenti</th><th>Dozimi</th><th>Dentisti</th></tr></thead>
            <tbody>
              {rx.slice(0, 3).map((r) => (
                <tr key={r.id}><td>{fmtDate(r.created_at)}</td><td><b>{r.medication}</b></td><td>{r.dosage || '—'}</td><td>{r.dentist_name}</td></tr>
              ))}
              {rx.length === 0 && <tr><td colSpan="4" className="muted">Nuk ke receta ende</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}