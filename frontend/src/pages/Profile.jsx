import { useEffect, useState } from 'react';
import { authApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ROLE_LABEL } from '../utils.js';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [error, setError] = useState('');
  const [pwError, setPwError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { authApi.me().then(setForm).catch((e) => setError(e.message)); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const me = await authApi.updateMe(form);
      setForm(me);
      updateUser({ full_name: me.full_name, email: me.email });
      setError('');
      toast('Profili u ruajt');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const changePw = async (e) => {
    e.preventDefault();
    if (pw.new_password !== pw.confirm) { setPwError('Fjalëkalimet e reja nuk përputhen'); return; }
    try {
      await authApi.changePassword({ current_password: pw.current_password, new_password: pw.new_password });
      setPw({ current_password: '', new_password: '', confirm: '' });
      setPwError('');
      toast('Fjalëkalimi u ndryshua');
    } catch (err) { setPwError(err.message); }
  };

  if (!form) return error ? <p className="error">{error}</p> : <div className="loading">Duke ngarkuar...</div>;
  const initials = form.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <>
      <h1>Profili im</h1>
      <div className="profile-grid">
        <form className="card" onSubmit={save}>
          <div className="profile-head">
            <div className="avatar big">{initials}</div>
            <div><h3>{form.full_name}</h3><span className="badge confirmed">{ROLE_LABEL[form.role]}</span></div>
          </div>
          {error && <p className="error">{error}</p>}
          <label className="field"><span>Emri i plotë *</span><input value={form.full_name} onChange={set('full_name')} required /></label>
          <div className="two-cols">
            <label className="field"><span>Email *</span><input type="email" value={form.email} onChange={set('email')} required /></label>
            <label className="field"><span>Telefoni</span><input value={form.phone || ''} onChange={set('phone')} /></label>
          </div>
          {user.role === 'dentist' && (
            <>
              <label className="field"><span>Specialiteti</span><input value={form.specialty || ''} onChange={set('specialty')} /><small className="muted-l">Shfaqet te “Ekipi ynë” në faqen publike</small></label>
              <label className="field"><span>Foto (URL)</span><input value={form.photo_url || ''} onChange={set('photo_url')} /></label>
              <label className="field"><span>Përshkrim i shkurtër</span><textarea rows="3" value={form.bio || ''} onChange={set('bio')} /></label>
            </>
          )}
          <button type="submit" disabled={busy}>{busy ? 'Duke ruajtur...' : 'Ruaj profilin'}</button>
        </form>

        <form className="card" onSubmit={changePw}>
          <h4 style={{ marginBottom: 14 }}>Ndrysho fjalëkalimin</h4>
          {pwError && <p className="error">{pwError}</p>}
          <label className="field"><span>Fjalëkalimi aktual</span><input type="password" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} required /></label>
          <label className="field"><span>Fjalëkalimi i ri (min. 8 karaktere)</span><input type="password" minLength="8" autoComplete="new-password" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} required /></label>
          <label className="field"><span>Përsërite fjalëkalimin e ri</span><input type="password" minLength="8" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></label>
          <button type="submit">Ndrysho fjalëkalimin</button>
        </form>
      </div>
    </>
  );
}