import { useEffect, useState } from 'react';
import { appointmentApi, invoiceApi, patientApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Icon from '../components/Icon.jsx';
import { INVOICE_STATUS, METHOD_LABEL, fmtDate, fmtDateTime, fmtMoney } from '../utils.js';

export default function Invoices() {
  const { user } = useAuth();
  const toast = useToast();
  const isPatient = user.role === 'patient';
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pay, setPay] = useState(null);       // fatura per pagese
  const [detail, setDetail] = useState(null); // fatura me historik pagesash
  const [creating, setCreating] = useState(false);

  const load = () => invoiceApi.list({ search, status })
    .then((x) => { setItems(x); setError(''); })
    .catch((e) => setError(e.message))
    .finally(() => setLoading(false));

  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [search, status]);

  const sum = (k) => items.reduce((a, i) => a + Number(i[k]), 0);

  const remove = async (i) => {
    if (!confirm(`Fshij faturën ${i.invoice_number} dhe pagesat e saj?`)) return;
    try { await invoiceApi.remove(i.id); toast('Fatura u fshi'); load(); } catch (e) { toast(e.message, 'err'); }
  };

  const openDetail = async (i) => {
    try { setDetail(await invoiceApi.get(i.id)); } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <div className="page-title">
        <div><h1>{isPatient ? 'Faturat e mia' : 'Faturat dhe pagesat'}</h1>
          {!isPatient && <p className="muted-l">Faturat krijohen automatikisht kur një termin shënohet i përfunduar.</p>}</div>
        {!isPatient && <div className="title-actions"><button onClick={() => setCreating(true)}><Icon name="plus" size={16} /> Faturë e re</button></div>}
      </div>

      <div className="kpi-grid three">
        <div className="kpi"><small>Faturuar</small><b>{fmtMoney(sum('amount'))}</b></div>
        <div className="kpi good"><small>Paguar</small><b>{fmtMoney(sum('paid_amount'))}</b></div>
        <div className={`kpi ${sum('due') > 0 ? 'bad' : ''}`}><small>Borxh</small><b>{fmtMoney(sum('due'))}</b></div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="card">
        <div className="toolbar">
          {!isPatient && <input className="grow" placeholder="Kërko pacient ose nr. fature..." value={search} onChange={(e) => setSearch(e.target.value)} />}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Të gjitha statuset</option>
            {Object.entries(INVOICE_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
          </select>
          <span className="count">{items.length} fatura</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nr.</th>{!isPatient && <th>Pacienti</th>}<th>Shërbimi</th><th>Data</th><th>Shuma</th><th>Paguar</th><th>Borxhi</th><th>Statusi</th><th></th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td><b>{i.invoice_number}</b></td>
                  {!isPatient && <td>{i.patient_name}</td>}
                  <td>{i.service_name || (i.appointment_id ? 'Trajtim' : '—')}</td>
                  <td>{fmtDate(i.created_at)}</td>
                  <td>{fmtMoney(i.amount)}</td>
                  <td>{fmtMoney(i.paid_amount)}</td>
                  <td className={Number(i.due) > 0 ? 'neg' : ''}>{fmtMoney(i.due)}</td>
                  <td><span className={`badge ${INVOICE_STATUS[i.status].cls}`}>{INVOICE_STATUS[i.status].label}</span></td>
                  <td className="row-actions">
                    <button className="icon-btn" title="Detajet" onClick={() => openDetail(i)}><Icon name="eye" size={16} /></button>
                    {!isPatient && Number(i.due) > 0 && <button onClick={() => setPay(i)}>Paguaj</button>}
                    {user.role === 'admin' && <button className="icon-btn danger" title="Fshij" onClick={() => remove(i)}><Icon name="trash" size={16} /></button>}
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && <tr><td colSpan="9" className="muted">Nuk ka fatura</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {pay && <PayModal invoice={pay} onClose={() => setPay(null)} onDone={() => { setPay(null); toast('Pagesa u regjistrua'); load(); }} />}
      {creating && <NewInvoiceModal onClose={() => setCreating(false)} onDone={() => { setCreating(false); toast('Fatura u krijua'); load(); }} />}
      {detail && (
        <div className="modal-back" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{detail.invoice_number}</h3>
            <dl className="detail-list">
              <div><dt>Pacienti</dt><dd>{detail.patient_name}</dd></div>
              <div><dt>Statusi</dt><dd><span className={`badge ${INVOICE_STATUS[detail.status].cls}`}>{INVOICE_STATUS[detail.status].label}</span></dd></div>
              <div><dt>Shuma</dt><dd>{fmtMoney(detail.amount)}</dd></div>
              <div><dt>Borxhi</dt><dd>{fmtMoney(detail.due)}</dd></div>
            </dl>
            <h4 style={{ margin: '16px 0 8px' }}>Pagesat</h4>
            {detail.payments.length === 0 ? <p className="muted-l">Asnjë pagesë ende.</p> : (
              <ul className="pay-list">
                {detail.payments.map((p) => <li key={p.id}><span>{fmtDateTime(p.paid_at)} <small className="muted-l">{METHOD_LABEL[p.method]}</small></span><b>{fmtMoney(p.amount)}</b></li>)}
              </ul>
            )}
            <div className="modal-actions"><button className="ghost" onClick={() => setDetail(null)}>Mbyll</button></div>
          </div>
        </div>
      )}
    </>
  );
}

function PayModal({ invoice, onClose, onDone }) {
  const [amount, setAmount] = useState(Number(invoice.due).toFixed(2));
  const [method, setMethod] = useState('cash');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await invoiceApi.pay(invoice.id, { amount, method }); onDone(); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>Regjistro pagesë</h3>
        <p className="muted-l" style={{ marginTop: -8 }}>{invoice.invoice_number} · {invoice.patient_name} · borxh {fmtMoney(invoice.due)}</p>
        {error && <p className="error">{error}</p>}
        <label className="field"><span>Shuma (€)</span>
          <input type="number" step="0.01" min="0.01" max={invoice.due} value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus />
        </label>
        <label className="field"><span>Mënyra e pagesës</span>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {Object.entries(METHOD_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <div className="modal-actions">
          <button type="submit" disabled={busy}>Ruaj pagesën</button>
          <button type="button" className="ghost" onClick={onClose}>Anulo</button>
        </div>
      </form>
    </div>
  );
}

function NewInvoiceModal({ onClose, onDone }) {
  const [patients, setPatients] = useState([]);
  const [appts, setAppts] = useState([]);
  const [form, setForm] = useState({ patient_id: '', appointment_id: '', amount: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { patientApi.list().then(setPatients).catch((e) => setError(e.message)); }, []);
  useEffect(() => {
    if (!form.patient_id) { setAppts([]); return; }
    appointmentApi.list({ status: 'completed' })
      .then((all) => setAppts(all.filter((a) => String(a.patient_id) === String(form.patient_id))))
      .catch(() => setAppts([]));
  }, [form.patient_id]);

  const pickAppt = (id) => {
    const a = appts.find((x) => String(x.id) === String(id));
    setForm({ ...form, appointment_id: id, amount: a && a.service_price != null ? a.service_price : form.amount });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await invoiceApi.create(form); onDone(); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>Faturë e re</h3>
        {error && <p className="error">{error}</p>}
        <label className="field"><span>Pacienti *</span>
          <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value, appointment_id: '' })} required>
            <option value="">Zgjidh...</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
        </label>
        <label className="field"><span>Termini i përfunduar (opsional)</span>
          <select value={form.appointment_id} onChange={(e) => pickAppt(e.target.value)} disabled={!form.patient_id}>
            <option value="">Pa termin</option>
            {appts.map((a) => <option key={a.id} value={a.id}>{fmtDate(a.appointment_date)} · {a.service_name || a.reason || 'Termin'}</option>)}
          </select>
        </label>
        <label className="field"><span>Shuma (€) *</span>
          <input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        </label>
        <div className="modal-actions">
          <button type="submit" disabled={busy}>Krijo faturën</button>
          <button type="button" className="ghost" onClick={onClose}>Anulo</button>
        </div>
      </form>
    </div>
  );
}