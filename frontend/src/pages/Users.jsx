import { useEffect, useState } from 'react';
import { userApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';

const ROLES = { admin: 'Administrator', dentist: 'Dentist', receptionist: 'Recepsionist', patient: 'Pacient' };
const STAFF_ROLES = Object.entries(ROLES).filter(([v]) => v !== 'patient');
const empty = { full_name: '', email: '', password: '', role: 'receptionist' };

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const load = () => userApi.list().then(setUsers).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await userApi.create(form);
      setForm(empty);
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  const changeRole = async (u, role) => {
    try {
      await userApi.update(u.id, { full_name: u.full_name, email: u.email, role });
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  const resetPassword = async (u) => {
    const password = prompt(`Fjalëkalim i ri për ${u.full_name} (min. 8 karaktere):`);
    if (!password) return;
    try {
      await userApi.update(u.id, { full_name: u.full_name, email: u.email, role: u.role, password });
      alert('Fjalëkalimi u ndryshua.');
    } catch (err) { setError(err.message); }
  };

  const remove = async (u) => {
    if (!confirm(`Fshij përdoruesin ${u.full_name}?`)) return;
    try {
      await userApi.remove(u.id);
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>Përdoruesit dhe rolet</h1>
      {error && <p className="error">{error}</p>}

      <form className="card grid" onSubmit={submit}>
        <input placeholder="Emri i plotë *" value={form.full_name} onChange={set('full_name')} required />
        <input type="email" placeholder="Email *" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Fjalëkalimi (min. 8) *" value={form.password} onChange={set('password')} required />
        <select value={form.role} onChange={set('role')}>
          {STAFF_ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button type="submit">Shto përdorues</button>
      </form>

      <table>
        <thead><tr><th>Emri</th><th>Email</th><th>Roli</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.full_name}{u.id === me.id && ' (ti)'}</td>
              <td>{u.email}</td>
              <td>
                {u.role === 'patient' ? (
                  <span className="badge confirmed">Pacient</span>
                ) : (
                  <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} disabled={u.id === me.id}>
                    {STAFF_ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                )}
              </td>
              <td>
                <button onClick={() => resetPassword(u)}>Ndrysho fjalëkalimin</button>{' '}
                {u.id !== me.id && <button className="danger" onClick={() => remove(u)}>Fshij</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
