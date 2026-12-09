const MONTHS = ['Jan', 'Shk', 'Mar', 'Pri', 'Maj', 'Qer', 'Kor', 'Gus', 'Sht', 'Tet', 'Nën', 'Dhj'];

export function series(rows, cumulative = false) {
  const now = new Date();
  const keys = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, MONTHS[d.getMonth()]];
  });
  return keys.map(([key, label]) => ({
    label,
    value: rows.filter((r) => (cumulative ? r.ym <= key : r.ym === key)).reduce((s, r) => s + r.count, 0),
  }));
}

export default function LineChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const pts = data.map((d, i) => [40 + i * (550 / (data.length - 1)), 190 - (d.value / max) * 170]);
  const line = pts.map((p) => p.join(',')).join(' ');
  return (
    <svg viewBox="0 0 610 215" className="bars" role="img" aria-label="Grafiku mujor">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1="40" x2="590" y1={190 - f * 170} y2={190 - f * 170} stroke="#e5e7eb" />
          <text x="34" y={194 - f * 170} textAnchor="end" fontSize="11" fill="#6b7280">{Math.round(max * f)}</text>
        </g>
      ))}
      <polygon points={`40,190 ${line} 590,190`} fill="#4f46e5" opacity=".18" />
      <polyline points={line} fill="none" stroke="#4f46e5" strokeWidth="2.5" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="4" fill="#4f46e5"><title>{`${data[i].label}: ${data[i].value}`}</title></circle>
          <text x={x} y="208" textAnchor="middle" fontSize="11" fill="#6b7280">{data[i].label}</text>
        </g>
      ))}
    </svg>
  );
}
