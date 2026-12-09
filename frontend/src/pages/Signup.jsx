import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthShell from '../components/AuthShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await signup(form);
      toast(`Llogaria u krijua. Mirë se erdhe, ${user.full_name}!`);
      navigate(from || '/app/appointments');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      icon="＋" title="Krijo llogarinë" subtitle="Bashkohu me DentaCare si pacient"
      headline="Nise rrugën drejt një buzëqeshjeje më të shëndetshme."
      text="Rezervo termine, shiko historikun dhe menaxho vizitat online."
      bullets={['Rezervim 24/7', 'Anulim i lehtë i termineve', 'Falas për pacientët']}
      footer={<>Ke llogari? <Link to="/login">Hyr</Link></>}
    >
      <form onSubmit={submit} className="auth-form">
        {error && <p className="error">{error}</p>}
        <div className="two-cols">
          <label className="field"><span>Emri</span><input value={form.first_name} onChange={set('first_name')} required /></label>
          <label className="field"><span>Mbiemri</span><input value={form.last_name} onChange={set('last_name')} required /></label>
        </div>
        <label className="field"><span>Email</span><input type="email" value={form.email} onChange={set('email')} required /></label>
        <label className="field"><span>Telefoni</span><input value={form.phone} onChange={set('phone')} /></label>
        <label className="field"><span>Fjalëkalimi (min. 8 karaktere)</span>
          <input type="password" minLength="8" value={form.password} onChange={set('password')} required />
        </label>
        <button type="submit" className="btn-block" disabled={busy}>{busy ? 'Duke krijuar...' : 'Krijo llogarinë'}</button>
      </form>
    </AuthShell>
  );
}