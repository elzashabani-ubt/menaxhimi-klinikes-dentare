import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { prescriptionApi, patientApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtDate } from '../utils.js';

const EMPTY = { patient_id: '', medication: '', dosage: '', instructions: '' };

export default function Prescriptions() {
  const { user } = useAuth();
    const [params] = useSearchParams();
  const canWrite = user.role === 'dentist';
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({ ...EMPTY, patient_id: params.get('patient') || '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => prescriptionApi.list().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));

  useEffect(() => {
    load();
    if (canWrite) prescriptionApi.myPatients().then(setPatients).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await prescriptionApi.create(form);
            setForm({ ...EMPTY, patient_id: form.patient_id });
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (id) => {
    if (!window.confirm('Ta fshij këtë recetë?')) return;
    try { await prescriptionApi.remove(id); load(); } catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>{user.role === 'patient' ? 'Recetat e mia' : 'Recetat'}</h1>
      {error && <p className="error">{error}</p>}

      {canWrite && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-head"><h4><Icon name="clipboard" size={18} /> Shkruaj recetë të re</h4></div>
          <form className="edit-form" onSubmit={submit}>
            <label className="field"><span>Pacienti</span>
              <select value={form.patient_id} onChange={set('patient_id')} required>
                <option value="">Zgjidh pacientin...</option>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
              </select>
            </label>
            <label className="field"><span>Medikamenti</span><input value={form.medication} onChange={set('medication')} required /></label>
            <label className="field"><span>Dozimi</span><input value={form.dosage} onChange={set('dosage')} placeholder="p.sh. 500mg, 3 herë në ditë" /></label>
            <label className="field"><span>Udhëzime</span><textarea rows="3" value={form.instructions} onChange={set('instructions')} /></label>
            <div className="modal-actions"><button type="submit"><Icon name="plus" size={16} /> Ruaj recetën</button></div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                {user.role !== 'patient' && <th>Pacienti</th>}
                {user.role !== 'dentist' && <th>Dentisti</th>}
                <th>Medikamenti</th><th>Dozimi</th><th>Udhëzime</th>
                {canWrite && <th></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td>{fmtDate(r.created_at)}</td>
                  {user.role !== 'patient' && <td><b>{r.patient_name}</b></td>}
                  {user.role !== 'dentist' && <td>{r.dentist_name}</td>}
                  <td><b>{r.medication}</b></td>
                  <td>{r.dosage || '—'}</td>
                  <td>{r.instructions || '—'}</td>
                  {canWrite && <td className="row-actions"><button className="icon-btn danger" title="Fshij" onClick={() => remove(r.id)}><Icon name="trash" size={16} /></button></td>}
                </tr>
              ))}
              {!loading && items.length === 0 && <tr><td colSpan="6" className="muted">Nuk ka receta ende</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}