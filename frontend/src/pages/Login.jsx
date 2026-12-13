import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast(`Mirë se u ktheve, ${user.full_name}!`);
      navigate(from || (user.role === 'patient' ? '/app/appointments' : '/app'));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      icon="➜" title="Hyr" subtitle="Shkruaj të dhënat për të vazhduar"
      headline="Mirë se u ktheve në panelin tënd dentar."
      text="Menaxho terminet, trajtimet, recetat dhe faturat, të gjitha në një vend."
      bullets={['Paneli sipas rolit për çdo përdorues', 'Rezervim i shpejtë i termineve', 'Të dhëna të sigurta']}
footer={<>Nuk ke llogari? <Link to="/signup">Regjistrohu</Link> · <Link to="/forgot-password">Harrova fjalëkalimin</Link></>}
    >
      <form onSubmit={submit} className="auth-form">
        {error && <p className="error">{error}</p>}
        <label className="field"><span>Email</span>
          <input type="email" placeholder="email@shembull.com" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required autoFocus />
        </label>
        <label className="field"><span>Fjalëkalimi</span>
          <input type="password" placeholder="••••••••" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button type="submit" className="btn-block" disabled={busy}>{busy ? 'Duke hyrë...' : 'Hyr'}</button>
      </form>
    </AuthShell>
  );
}