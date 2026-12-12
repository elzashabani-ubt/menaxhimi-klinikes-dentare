import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { appointmentApi, invoiceApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS, fmtDateTime, fmtMoney, isoDate } from '../utils.js';

export default function ReceptionHome() {
  const { user } = useAuth();
  const [appts, setAppts] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
    const [payId, setPayId] = useState(null);
  const [method, setMethod] = useState('cash');

  const load = () => {
    appointmentApi.list().then(setAppts).catch((e) => setError(e.message));
    invoiceApi.list().then(setInvoices).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { await appointmentApi.setStatus(id, status); setError(''); load(); } catch (e) { setError(e.message); }
  };
  const pay = async (inv) => {
    const remaining = Number(inv.amount) - Number(inv.paid_amount);
    try {
      await invoiceApi.pay(inv.id, { amount: remaining, method });
      setPayId(null); setError(''); load();
    } catch (e) { setError(e.message); }
  };
  if (!appts) return <div className="loading">Duke ngarkuar...</div>;

  const today = isoDate(new Date());
  const byDate = (a, b) => String(a.appointment_date).localeCompare(String(b.appointment_date));
  const todays = appts.filter((a) => String(a.appointment_date).startsWith(today)).sort(byDate);
  const pending = appts.filter((a) => a.status === 'pending').sort(byDate);
  const unpaid = invoices.filter((i) => i.status !== 'paid');
  const due = unpaid.reduce((s, i) => s + Number(i.amount || 0) - Number(i.paid_amount || 0), 0);

  return (
    <>
      <div className="hero-banner">
        <div className="hero-text">
          <small><Icon name="shield" size={15} /> Recepsion</small>
          <h2>Mirësevjen, {user.full_name.split(' ')[0]}</h2>
          <p>Terminet e sotme, konfirmimet në pritje dhe pagesat e papaguara.</p>
          <div className="hero-actions">
            <Link to="/app/appointments"><Icon name="calendar" size={17} /> Termin i ri</Link>
            <Link to="/app/patients"><Icon name="user" size={17} /> Pacientët</Link>
            <Link to="/app/invoices"><Icon name="receipt" size={17} /> Faturat</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><Icon name="tooth" size={150} /></div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="stat-grid">
        <div className="stat"><div><small>TERMINE SOT</small><b>{todays.length}</b><em className="neutral">{todays.filter((a) => a.status === 'completed').length} të përfunduara</em></div><span><Icon name="calendar" size={24} /></span></div>
        <div className="stat"><div><small>PËR T'U KONFIRMUAR</small><b>{pending.length}</b><em className="neutral">në pritje</em></div><span><Icon name="clock" size={24} /></span></div>
        <div className="stat"><div><small>FATURA TË PAPAGUARA</small><b>{unpaid.length}</b><em className="neutral">gjithsej</em></div><span><Icon name="receipt" size={24} /></span></div>
        <div className="stat"><div><small>BORXHI</small><b>{fmtMoney(due)}</b><em className={due > 0 ? 'bad' : 'neutral'}>për t'u mbledhur</em></div><span><Icon name="euro" size={24} /></span></div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Terminet e sotme</h4><Link className="btn-sm" to="/app/appointments">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ora</th><th>Pacienti</th><th>Dentisti</th><th>Shërbimi</th><th>Statusi</th><th></th></tr></thead>
            <tbody>
              {todays.map((a) => (
                <tr key={a.id}>
                  <td>{fmtDateTime(a.appointment_date).split(', ')[1]}</td>
                  <td><Link to={`/app/appointments/${a.id}`}><b>{a.patient_name}</b></Link></td>
                  <td>{a.dentist_name}</td>
                  <td>{a.service_name || a.reason || '—'}</td>
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label}</span></td>
                  <td className="row-actions">
                    {a.status === 'pending' && <button className="btn-sm" onClick={() => setStatus(a.id, 'confirmed')}>Konfirmo</button>}
                    {['pending', 'confirmed'].includes(a.status) && <button className="btn-sm" onClick={() => setStatus(a.id, 'completed')}>Përfundo</button>}
                    {['pending', 'confirmed'].includes(a.status) && <button className="btn-sm" onClick={() => setStatus(a.id, 'no_show')}>Mungoi</button>}
                  </td>
                </tr>
              ))}
              {todays.length === 0 && <tr><td colSpan="6" className="muted">Nuk ka termine sot</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Në pritje të konfirmimit</h4></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Pacienti</th><th>Dentisti</th><th>Rreziku</th><th></th></tr></thead>
            <tbody>
              {pending.slice(0, 8).map((a) => (
                <tr key={a.id}>
                  <td>{fmtDateTime(a.appointment_date)}</td>
                  <td><Link to={`/app/appointments/${a.id}`}><b>{a.patient_name}</b></Link></td>
                  <td>{a.dentist_name}</td>
                  <td>{a.risk != null ? `${a.risk}%` : '—'}</td>
                  <td className="row-actions">
                    <button className="btn-sm" onClick={() => setStatus(a.id, 'confirmed')}>Konfirmo</button>
                    <button className="btn-sm" onClick={() => setStatus(a.id, 'cancelled')}>Anulo</button>
                  </td>
                </tr>
              ))}
              {pending.length === 0 && <tr><td colSpan="5" className="muted">Asgjë në pritje</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="toolbar"><h4 className="grow">Faturat e papaguara</h4><Link className="btn-sm" to="/app/invoices">Të gjitha</Link></div>
        <div className="table-wrap">
          <table>
                      <thead><tr><th>Fatura</th><th>Totali</th><th>Paguar</th><th>Mbetet</th><th></th></tr></thead>
            <tbody>
              {unpaid.slice(0, 6).map((i) => (
                <tr key={i.id}>
                  <td><b>{i.invoice_number}</b></td>
                  <td>{fmtMoney(i.amount)}</td>
                  <td>{fmtMoney(i.paid_amount)}</td>
                  <td>{fmtMoney(Number(i.amount) - Number(i.paid_amount))}</td>
                  <td className="row-actions">
                    {payId === i.id ? (
                      <>
                        <select value={method} onChange={(e) => setMethod(e.target.value)}>
                          <option value="cash">Para në dorë</option>
                          <option value="card">Kartelë</option>
                          <option value="transfer">Transfertë</option>
                        </select>
                        <button className="btn-sm" onClick={() => pay(i)}>Konfirmo</button>
                        <button className="btn-sm" onClick={() => setPayId(null)}>Anulo</button>
                      </>
                    ) : (
                      <button className="btn-sm" onClick={() => setPayId(i.id)}>Paguaj</button>
                    )}
                  </td>
                </tr>
              ))}
              {unpaid.length === 0 && <tr><td colSpan="5" className="muted">Të gjitha faturat janë paguar</td></tr>}
            </tbody>
                      </table>
        </div>
      </div>
    </>
  );
}