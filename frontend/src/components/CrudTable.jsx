import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';
import Icon from './Icon.jsx';

const isOn = (v) => v === true || v === 1 || v === '1';

// fields: createOnly = shfaqet vetem kur shtohet; editOnly = vetem kur ndryshohet
export default function CrudTable({
  addLabel = 'Shto', api, columns, fields, searchKeys = [], searchPlaceholder = 'Kërko...',
  canAdd = true, canEdit = true, canDelete = true,
}) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (i ri) | rreshti
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  const load = () => api.list().then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const open = (row) => {
    setEditing(row || {});
    setForm(row ? { ...row } : Object.fromEntries(fields.map((f) => [f.key, f.default ?? ''])));
    setError('');
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) await api.update(editing.id, form);
      else await api.create(form);
      toast(editing.id ? 'Ndryshimet u ruajtën' : 'U shtua me sukses');
      setEditing(null);
      setError('');
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (row) => {
    if (!confirm('Fshij këtë regjistër?')) return;
    try { await api.remove(row.id); toast('U fshi'); setError(''); load(); } catch (err) { toast(err.message, 'err'); }
  };

  const filtered = rows.filter((r) =>
    !q || searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q.toLowerCase())));

  const set = (k, v) => setForm({ ...form, [k]: v });
  const visible = editing ? fields.filter((f) => (editing.id ? !f.createOnly : !f.editOnly)) : [];

  return (
    <>
      {error && !editing && <p className="error">{error}</p>}
      <div className="card">
        <div className="toolbar">
          {searchKeys.length > 0 && (
            <input className="grow" placeholder={searchPlaceholder} value={q} onChange={(e) => setQ(e.target.value)} />
          )}
          <span className="count">{filtered.length} regjistra</span>
          {canAdd && <button onClick={() => open(null)}><Icon name="plus" size={16} /> {addLabel}</button>}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                {(canEdit || canDelete) && <th></th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}
                  {(canEdit || canDelete) && (
                    <td className="row-actions">
                      {canEdit && <button className="icon-btn" onClick={() => open(r)} title="Ndrysho" aria-label="Ndrysho"><Icon name="edit" size={16} /></button>}
                      {canDelete && <button className="icon-btn danger" onClick={() => remove(r)} title="Fshij" aria-label="Fshij"><Icon name="trash" size={16} /></button>}
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={columns.length + 1} className="muted">Nuk ka të dhëna</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="modal-back" onClick={() => setEditing(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3>{editing.id ? 'Ndrysho' : addLabel}</h3>
            {error && <p className="error">{error}</p>}
            {visible.map((f) => (
              <label key={f.key} className="field">
                <span>{f.label}</span>
                {f.type === 'select' ? (
                  <select value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required}>
                    <option value="">Zgjidh...</option>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea rows="3" value={form[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
                ) : f.type === 'checkbox' ? (
                  <input type="checkbox" checked={isOn(form[f.key])} onChange={(e) => set(f.key, e.target.checked)} />
                ) : (
                  <input type={f.type || 'text'} step={f.step} min={f.min} value={form[f.key] ?? ''}
                    placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} required={f.required} />
                )}
                {f.hint && <small className="muted-l">{f.hint}</small>}
              </label>
            ))}
            <div className="modal-actions">
              <button type="submit">Ruaj</button>
              <button type="button" className="ghost" onClick={() => setEditing(null)}>Anulo</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}