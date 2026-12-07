export const fmtMoney = (n) => `€${Number(n || 0).toFixed(2)}`;

export const fmtDateTime = (s) => {
  if (!s) return '';
  const d = new Date(String(s).replace(' ', 'T'));
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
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
