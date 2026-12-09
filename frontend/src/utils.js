export const fmtMoney = (n) => `€${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MONTHS = ['Jan', 'Shk', 'Mar', 'Pri', 'Maj', 'Qer', 'Kor', 'Gus', 'Sht', 'Tet', 'Nën', 'Dhj'];
const p2 = (n) => String(n).padStart(2, '0');
const toDate = (s) => new Date(String(s).replace(' ', 'T'));

// Formatim i vete (emrat shqip te muajve), pa varesi nga gjuha e shfletuesit
export const fmtDate = (s) => {
  if (!s) return '';
  const d = toDate(s);
  return `${p2(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const fmtDateTime = (s) => {
  if (!s) return '';
  const d = toDate(s);
  return `${fmtDate(s)}, ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

// Liste muajsh nga data 'from' deri 'to' (YYYY-MM-DD), me vlera nga map {YYYY-MM: numer}
export const monthSeries = (from, to, map) => {
  const [fy, fm] = from.split('-').map(Number);
  const [ty, tm] = to.split('-').map(Number);
  const out = [];
  for (let y = fy, m = fm; y < ty || (y === ty && m <= tm); m === 12 ? (y++, m = 1) : m++) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    out.push({ key, label: `${MONTHS[m - 1]} ${String(y).slice(2)}`, value: map[key] || 0 });
  }
  return out;
};

// Dita lokale ne formatin YYYY-MM-DD
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const INVOICE_STATUS = {
  unpaid: { label: 'Pa paguar', cls: 'cancelled' },
  partially_paid: { label: 'Pjesërisht', cls: 'pending' },
  paid: { label: 'Paguar', cls: 'completed' },
};

export const METHOD_LABEL = { cash: 'Para në dorë', card: 'Kartelë', transfer: 'Transfertë' };

// Shkarkon nje CSV (me BOM qe Excel te lexoje shkronjat shqipe)
export const downloadCsv = (filename, rows) => {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

export const STATUS = {
  pending: { label: 'Në pritje', color: '#2563eb' },
  confirmed: { label: 'Konfirmuar', color: '#06b6d4' },
  completed: { label: 'Përfunduar', color: '#22c55e' },
  cancelled: { label: 'Anuluar', color: '#f59e0b' },
  no_show: { label: 'Mungoi', color: '#a855f7' },
};

export const ROLE_LABEL = { admin: 'Administrator', dentist: 'Dentist', receptionist: 'Recepsionist', patient: 'Pacient' };

// <input type="datetime-local"> <-> formati i MySQL
export const toApiDate = (v) => `${v.replace('T', ' ')}:00`;
export const toInputDate = (s) => String(s).replace(' ', 'T').slice(0, 16);

export const riskLevel = (r) => (r < 35 ? 'low' : r < 55 ? 'mid' : 'high');
export const riskLabel = (r) => (r < 35 ? 'Rrezik i ulët' : r < 55 ? 'Rrezik mesatar' : 'Rrezik i lartë');