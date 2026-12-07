import { useEffect, useState } from 'react';
import { patientApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';

const empty = { first_name: '', last_name: '', date_of_birth: '', gender: '', phone: '', email: '', address: '', medical_notes: '' };

export default function Patients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const load = () => patientApi.list(search).then(setPatients).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [search]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await patientApi.create(form);
      setForm(empty);
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (id) => {
    if (!confirm('Fshij pacientin?')) return;
    await patientApi.remove(id);
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <h1>Pacientët</h1>
      {error && <p className="error">{error}</p>}
      <form className="card grid" onSubmit={submit}>
        <input placeholder="Emri *" value={form.first_name} onChange={set('first_name')} />
        <input placeholder="Mbiemri *" value={form.last_name} onChange={set('last_name')} />
        <input type="date" value={form.date_of_birth} onChange={set('date_of_birth')} />
        <select value={form.gender} onChange={set('gender')}>
          <option value="">Gjinia</option><option value="M">Mashkull</option><option value="F">Femër</option>
        </select>
        <input placeholder="Telefoni" value={form.phone} onChange={set('phone')} />
        <input placeholder="Email" value={form.email} onChange={set('email')} />
        <input placeholder="Adresa" value={form.address} onChange={set('address')} />
        <input placeholder="Shënime mjekësore" value={form.medical_notes} onChange={set('medical_notes')} />
        <button type="submit">Shto pacient</button>
      </form>

      <input className="search" placeholder="Kërko (emër, mbiemër, telefon)..." value={search}
        onChange={(e) => setSearch(e.target.value)} />

      <table>
        <thead><tr><th>Emri</th><th>Telefoni</th><th>Email</th><th>Data lindjes</th><th></th></tr></thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td>{p.first_name} {p.last_name}</td>
              <td>{p.phone}</td><td>{p.email}</td><td>{p.date_of_birth}</td>
              <td>{user.role === 'admin' && <button className="danger" onClick={() => remove(p.id)}>Fshij</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
