import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { appointmentApi, patientApi, serviceApi, authApi, reviewApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import { STATUS, fmtDateTime, fmtDate, riskLevel } from '../utils.js';

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = 8 + Math.floor(i / 2);
  return `${String(h).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
});

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Appointments() {
  const { user } = useAuth();
  const isPatient = user.role === 'patient';
  const canCreate = isPatient || ['admin', 'receptionist'].includes(user.role);
  const [params] = useSearchParams();

  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [dentists, setDentists] = useState([]);
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(!!params.get('service'));
  const [form, setForm] = useState({ patient_id: '', dentist_id: '', service_id: params.get('service') || '', date: '', time: '', reason: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [mine, setMine] = useState([]);
  const [rate, setRate] = useState(null);
  const [slots, setSlots] = useState([]);

  const load = () => appointmentApi.list({ search, status }).then(setItems).catch((e) => setError(e.message));

  useEffect(() => { load(); }, [search, status]);
  useEffect(() => {
    serviceApi.list().then(setServices);
    authApi.dentists().then(setDentists);
    if (!isPatient) patientApi.list().then(setPatients).catch(() => {});
    if (isPatient) reviewApi.mine().then(setMine).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    setSlots([]);
    if (!form.dentist_id || !form.date) return;
    let active = true;
    appointmentApi.freeSlots({ dentist_id: form.dentist_id, date: form.date, service_id: form.service_id })
      .then((list) => {
        if (!active) return;
        setSlots(list);
        setForm((f) => (list.includes(f.time) ? f : { ...f, time: '' }));
      })
      .catch((e) => setError(e.message));
    return () => { active = false; };
  }, [form.dentist_id, form.date, form.service_id]);

  const submit = async (e) => {
    e.preventDefault();
    if (new Date(`${form.date}T12:00`).getDay() === 0) {
      setOk(''); setError('Klinika nuk punon të dielën');
      return;
    }
    try {
      const { date, time, ...rest } = form;
      await appointmentApi.create({ ...rest, appointment_date: `${date} ${time}:00` });
      setForm({ patient_id: '', dentist_id: '', service_id: '', date: '', time: '', reason: '' });
      setShowForm(false);
      setError('');
      setOk('Termini u caktua me sukses.');
      load();
    } catch (err) { setOk(''); setError(err.message); }
  };

  const cancel = async (id) => {
    if (!confirm('Anulo këtë termin?')) return;
    try { await appointmentApi.cancel(id); setError(''); load(); } catch (err) { setError(err.message); }
  };

  const remove = async (id) => {
    if (!confirm('Fshij terminin përgjithmonë?')) return;
    try { await appointmentApi.remove(id); load(); } catch (err) { setError(err.message); }
  };

  const openRate = (a) => {
    const ex = mine.find((m) => m.dentist_id === a.dentist_id);
    setRate({ dentist_id: a.dentist_id, dentist_name: a.dentist_name, rating: ex?.rating || 5, comment: ex?.comment || '', existing: !!ex });
  };

  const saveRating = async (e) => {
    e.preventDefault();
    try {
      await reviewApi.saveMine({ dentist_id: rate.dentist_id, rating: rate.rating, comment: rate.comment });
      setRate(null); setError(''); setOk('Faleminderit për vlerësimin!');
      reviewApi.mine().then(setMine);
    } catch (err) { setOk(''); setError(err.message); }
  };

  const editReview = (m) => {
    setRate({ dentist_id: m.dentist_id, dentist_name: m.dentist_name, rating: m.rating, comment: m.comment || '', existing: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteReview = async (id) => {
    if (!confirm('Ta fshij këtë vlerësim?')) return;
    try {
      await reviewApi.removeMine(id);
      setError(''); setOk('Vlerësimi u fshi.');
      setMine((list) => list.filter((m) => m.id !== id));
    } catch (err) { setOk(''); setError(err.message); }
  };

  return (
    <>
      <h1>{isPatient ? 'Terminet e mia' : 'Terminet'}</h1>
      {error && <p className="error">{error}</p>}
      {ok && <p className="success">{ok}</p>}

      {rate && (
        <form className="card" onSubmit={saveRating} style={{ marginBottom: 20 }}>
          <h4>{rate.existing ? 'Ndrysho vlerësimin për' : 'Vlerëso'} {rate.dentist_name}</h4>
          <div style={{ fontSize: 30, margin: '8px 0' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} onClick={() => setRate({ ...rate, rating: n })}
                style={{ cursor: 'pointer', color: n <= rate.rating ? '#f59e0b' : '#cbd5e1' }}>★</span>
            ))}
          </div>
          <textarea rows="4" style={{ width: '100%' }} placeholder="Koment (opsional)" value={rate.comment} onChange={(e) => setRate({ ...rate, comment: e.target.value })} />
          <div className="modal-actions">
            <button type="submit">Ruaj vlerësimin</button>
            <button type="button" className="ghost" onClick={() => setRate(null)}>Anulo</button>
          </div>
        </form>
      )}

      {showForm && (
        <form className="card grid" onSubmit={submit}>
          {!isPatient && (
            <select value={form.patient_id} onChange={set('patient_id')} required>
              <option value="">Zgjidh pacientin</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
            </select>
          )}
          <select value={form.service_id} onChange={set('service_id')}>
            <option value="">Shërbimi (opsional)</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.duration_min} min)</option>)}
          </select>
          <select value={form.dentist_id} onChange={set('dentist_id')} required>
            <option value="">Zgjidh dentistin</option>
            {dentists.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
          </select>
          <input type="date" min={todayStr()} value={form.date} onChange={set('date')} required />
          <select value={form.time} onChange={set('time')} required>
            <option value="">Zgjidh orën</option>
            {slots.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
          <input placeholder="Arsyeja" value={form.reason} onChange={set('reason')} />
          <button type="submit">Cakto termin</button>
        </form>
      )}

      <div className="card">
        <div className="toolbar">
          <input className="grow" placeholder="Kërko pacient / shërbim / arsye..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Të gjitha statuset</option>
            {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
          </select>
          {canCreate && <button onClick={() => setShowForm(!showForm)}>{showForm ? 'Mbyll' : 'Termin i ri'}</button>}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Pacienti</th><th>Dentisti</th><th>Shërbimi</th><th>Data dhe ora</th>{!isPatient && <th>Rreziku</th>}<th>Statusi</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td><b>{a.patient_name}</b><br /><small className="muted-l">{a.patient_phone}</small></td>
                  <td>{a.dentist_name}</td>
                  <td>{a.service_name || a.reason || '—'}</td>
                  <td>{fmtDateTime(a.appointment_date)}</td>
                  {!isPatient && <td>{a.risk != null ? <span className={`risk ${riskLevel(a.risk)}`}>{a.risk}%</span> : '—'}</td>}
                  <td><span className={`badge ${a.status}`}>{STATUS[a.status]?.label ?? a.status ?? '—'}</span></td>
                  <td className="row-actions">
                    <Link className="btn-sm" to={`/app/appointments/${a.id}`} title="Shiko" aria-label="Shiko"><Icon name="eye" size={16} /></Link>
                    {isPatient && ['pending', 'confirmed'].includes(a.status) && <button className="danger" onClick={() => cancel(a.id)}>Anulo</button>}
                    {isPatient && a.status === 'completed' && (
                      <button className="btn-sm" onClick={() => openRate(a)}>
                        {mine.some((m) => m.dentist_id === a.dentist_id) ? '⭐ Ndrysho vlerësimin' : '⭐ Vlerëso'}
                      </button>
                    )}
                    {user.role === 'admin' && <button className="icon-btn danger" onClick={() => remove(a.id)} title="Fshij" aria-label="Fshij"><Icon name="trash" size={16} /></button>}
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan="7" className="muted">Nuk ka termine</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {isPatient && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="toolbar"><h4 className="grow">Vlerësimet e mia</h4></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Data</th><th>Dentisti</th><th>Vlerësimi</th><th>Komenti</th><th></th></tr></thead>
              <tbody>
                {mine.map((m) => (
                  <tr key={m.id}>
                    <td>{fmtDate(m.created_at)}</td>
                    <td><b>{m.dentist_name}</b></td>
                    <td style={{ color: '#f59e0b', whiteSpace: 'nowrap' }}>{'★'.repeat(m.rating)}{'☆'.repeat(5 - m.rating)}</td>
                    <td>{m.comment || '—'}</td>
                    <td className="row-actions">
                      <button className="btn-sm" onClick={() => editReview(m)}>Ndrysho</button>
                      <button className="icon-btn danger" title="Fshij" onClick={() => deleteReview(m.id)}><Icon name="trash" size={16} /></button>
                    </td>
                  </tr>
                ))}
                {mine.length === 0 && <tr><td colSpan="5" className="muted">Nuk ke vlerësuar asnjë dentist ende</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}