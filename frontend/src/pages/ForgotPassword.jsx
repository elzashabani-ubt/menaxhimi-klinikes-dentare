import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { authApi } from '../api/services.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [form, setForm] = useState({ code: '', new_password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const sendCode = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await authApi.forgot(email); setError(''); setStep(2); } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const reset = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await authApi.reset({ email, ...form });
      toast('Fjalëkalimi u ndryshua. Hyr me fjalëkalimin e ri.');
      navigate('/login');
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell
      icon="🔑" title="Harrova fjalëkalimin"
      subtitle={step === 1 ? 'Shkruaj email-in dhe do të marrësh një kod 6-shifror' : 'Shkruaj kodin dhe fjalëkalimin e ri'}
      headline="Rikthe qasjen në llogarinë tënde."
      text="Kodi vlen 15 minuta dhe përdoret vetëm një herë."
      bullets={['Kod 6-shifror', 'Vlen 15 minuta', 'Fjalëkalim i ri me të paktën 8 karaktere']}
      footer={<>Të kujtohet? <Link to="/login">Hyr</Link></>}
    >
      {step === 1 ? (
        <form onSubmit={sendCode} className="auth-form">
          {error && <p className="error">{error}</p>}
          <label className="field"><span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </label>
          <button type="submit" className="btn-block" disabled={busy}>{busy ? 'Duke dërguar...' : 'Dërgo kodin'}</button>
        </form>
      ) : (
        <form onSubmit={reset} className="auth-form">
          {error && <p className="error">{error}</p>}
          <label className="field"><span>Kodi (6 shifra)</span>
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} maxLength={6} required autoFocus />
          </label>
          <label className="field"><span>Fjalëkalimi i ri (min. 8 karaktere)</span>
            <input type="password" value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} minLength={8} required />
          </label>
          <button type="submit" className="btn-block" disabled={busy}>{busy ? 'Duke ruajtur...' : 'Ndrysho fjalëkalimin'}</button>
        </form>
      )}
    </AuthShell>
  );
}