import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { appointmentApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { STATUS, INVOICE_STATUS, fmtDateTime, fmtMoney, toApiDate, toInputDate, riskLevel, riskLabel } from '../utils.js';

export default function AppointmentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStaff = user.role !== 'patient';
  const [a, setA] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [tr, setTr] = useState({ items: [], total: 0, invoice: null });
  const [tForm, setTForm] = useState({ name: '', tooth_number: '', price: '' });

  const loadTreatments = () => appointmentApi.treatments(id).then(setTr).catch(() => {});
  const load = () => { loadTreatments(); return appointmentApi.get(id).then((x) => {
    setA(x);
    setForm({ appointment_date: toInputDate(x.appointment_date), status: x.status, reason: x.reason || '', notes: x.notes || '' });
  }).catch((e) => setError(e.message)); };

  useEffect(() => { load(); }, [id]);

  const act = async (fn) => {
    try { await fn(); setError(''); setEdit(false); load(); } catch (err) { setError(err.message); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const addTreatment = async (e, preset) => {
    e?.preventDefault();
    try {
      setTr(await appointmentApi.addTreatment(id, preset || tForm));
      setTForm({ name: '', tooth_number: '', price: '' });
      setError('');
    } catch (err) { setError(err.message); }
  };
  const removeTreatment = async (tid) => {
    try { setTr(await appointmentApi.removeTreatment(id, tid)); setError(''); } catch (err) { setError(err.message); }
  };

  if (error && !a) return <><Link to="/app/appointments">← Kthehu</Link><p className="error">{error}</p></>;
  if (!a) return <p>Duke ngarkuar...</p>;

  const open = ['pending', 'confirmed'].includes(a.status);

  return (
    <>
      <Link to="/app/appointments">← Kthehu te terminet</Link>
      <h1>Termini #{a.id}</h1>
      {error && <p className="error">{error}</p>}

      <div className="detail-grid">
        <div className="card">
          <div className="detail-head">
            <div>
              <h3>{a.service_name || a.reason || 'Termin'}</h3>
              <span className={`badge ${a.status}`}>{STATUS[a.status].label}</span>
            </div>
            <div className="detail-date"><b>{fmtDateTime(a.appointment_date)}</b><small>{a.duration_min} min</small></div>
          </div>

          <dl className="detail-list">
            <div><dt>Pacienti</dt><dd>{a.patient_name}</dd></div>
            <div><dt>Dentisti</dt><dd>{a.dentist_name}</dd></div>
            <div><dt>Telefoni</dt><dd>{a.patient_phone || '—'}</dd></div>
            <div><dt>Çmimi</dt><dd>{a.service_price != null ? fmtMoney(a.service_price) : '—'}</dd></div>
            <div><dt>Arsyeja</dt><dd>{a.reason || '—'}</dd></div>
            <div><dt>Shënime</dt><dd>{a.notes || '—'}</dd></div>
          </dl>

          {isStaff && !edit && (
            <div className="detail-actions">
              {a.status === 'pending' && <button onClick={() => act(() => appointmentApi.setStatus(a.id, 'confirmed'))}>✔ Konfirmo</button>}
              {open && <button onClick={() => act(() => appointmentApi.setStatus(a.id, 'completed'))}>✔ Përfundo</button>}
              {open && <button onClick={() => act(() => appointmentApi.setStatus(a.id, 'no_show'))}>🚫 Mungoi</button>}
              {open && <button className="danger" onClick={() => act(() => appointmentApi.setStatus(a.id, 'cancelled'))}>Anulo</button>}
               {user.role === 'dentist' && <Link className="btn-sm" to={`/app/prescriptions?patient=${a.patient_id}`}>💊 Shkruaj recetë</Link>}
              <button className="ghost" onClick={() => setEdit(true)}>✏️ Ndrysho</button>
            </div>
          )}
          {!isStaff && open && (
            <div className="detail-actions">
              <button className="danger" onClick={() => act(() => appointmentApi.cancel(a.id))}>Anulo terminin</button>
            </div>
          )}

          {edit && (
            <form className="edit-form" onSubmit={(e) => { e.preventDefault(); act(() => appointmentApi.update(a.id, { ...form, appointment_date: toApiDate(form.appointment_date) })); }}>
              <label className="field"><span>Data dhe ora</span><input type="datetime-local" value={form.appointment_date} onChange={set('appointment_date')} required /></label>
              <label className="field"><span>Statusi</span>
                <select value={form.status} onChange={set('status')}>
                  {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
                </select>
              </label>
              <label className="field"><span>Arsyeja</span><input value={form.reason} onChange={set('reason')} /></label>
              <label className="field"><span>Shënime</span><textarea rows="3" value={form.notes} onChange={set('notes')} /></label>
              <div className="modal-actions">
                <button type="submit">Ruaj</button>
                <button type="button" className="ghost" onClick={() => setEdit(false)}>Anulo</button>
              </div>
            </form>
          )}
        </div>

        {isStaff && (
          <div className="card risk-card">
            <h4>🤖 Rreziku i mungesës</h4>
            {a.risk != null ? (
              <>
                <div className="risk-big">{a.risk}%</div>
                <span className={`risk ${riskLevel(a.risk)}`}>{riskLabel(a.risk)}</span>
                <p className="muted-l">Vlerësim i bazuar në historikun e pacientit, kohën deri te termini dhe orarin. Dërgo një kujtesë për ta ulur rrezikun.</p>
              </>
            ) : <p className="muted-l">Rreziku llogaritet vetëm për terminet në pritje ose të konfirmuara.</p>}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-head">
          <h4><Icon name="clipboard" size={18} /> Trajtimet e kryera</h4>
          {tr.invoice && (
            <span className="inline-info">
              Fatura {tr.invoice.invoice_number} <span className={`badge ${INVOICE_STATUS[tr.invoice.status].cls}`}>{INVOICE_STATUS[tr.invoice.status].label}</span>
            </span>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Trajtimi</th><th>Dhëmbi</th><th>Çmimi</th>{isStaff && <th></th>}</tr></thead>
            <tbody>
              {tr.items.map((t) => (
                <tr key={t.id}><td><b>{t.name}</b></td><td>{t.tooth_number || '—'}</td><td>{fmtMoney(t.price)}</td>
                  {isStaff && <td className="row-actions"><button className="icon-btn danger" title="Hiq" onClick={() => removeTreatment(t.id)}><Icon name="trash" size={16} /></button></td>}
                </tr>
              ))}
              {tr.items.length === 0 && <tr><td colSpan="4" className="muted">Asnjë trajtim i regjistruar</td></tr>}
            </tbody>
            {tr.items.length > 0 && <tfoot><tr><td colSpan="2"><b>Totali</b></td><td colSpan={isStaff ? 2 : 1}><b>{fmtMoney(tr.total)}</b></td></tr></tfoot>}
          </table>
        </div>
        {isStaff && (
          <form className="treatment-form" onSubmit={addTreatment}>
            <input placeholder="Trajtimi (p.sh. Mbushje)" value={tForm.name} onChange={(e) => setTForm({ ...tForm, name: e.target.value })} required />
            <input placeholder="Dhëmbi" className="narrow" value={tForm.tooth_number} onChange={(e) => setTForm({ ...tForm, tooth_number: e.target.value })} />
            <input type="number" step="0.01" min="0" placeholder="Çmimi €" className="narrow" value={tForm.price} onChange={(e) => setTForm({ ...tForm, price: e.target.value })} required />
            <button type="submit"><Icon name="plus" size={16} /> Shto</button>
            {a.service_name && tr.items.length === 0 && (
              <button type="button" className="ghost" onClick={() => addTreatment(null, { name: a.service_name, tooth_number: '', price: a.service_price ?? 0 })}>
                Shto “{a.service_name}” ({fmtMoney(a.service_price)})
              </button>
            )}
          </form>
        )}
        {isStaff && <p className="muted-l" style={{ marginTop: 10 }}>Kur termini shënohet “Përfundo”, fatura krijohet automatikisht nga këto trajtime (ose nga çmimi i shërbimit).</p>}
      </div>
    </>
  );
}