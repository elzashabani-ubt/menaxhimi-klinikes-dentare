export const COLORS = ['#2563eb', '#06b6d4', '#22c55e', '#f59e0b', '#a855f7', '#ef4444'];

export default function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 70, C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="donut">
      <svg viewBox="0 0 200 200" width="220" height="220">
        <circle cx="100" cy="100" r={R} fill="none" stroke="#e5e7eb" strokeWidth="28" />
        {total > 0 && data.map((d, i) => {
          const len = (d.value / total) * C;
          const el = (
            <circle key={d.label} cx="100" cy="100" r={R} fill="none" stroke={d.color || COLORS[i % COLORS.length]}
              strokeWidth="28" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
              transform="rotate(-90 100 100)" />
          );
          offset += len;
          return el;
        })}
        <text x="100" y="106" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1f2937">{total}</text>
      </svg>
      {total === 0 && <p className="muted">Nuk ka të dhëna ende</p>}
      <ul className="legend">
        {data.map((d, i) => (
          <li key={d.label}>
            <i style={{ background: d.color || COLORS[i % COLORS.length] }} /> {d.label} ({d.value})
          </li>
        ))}
      </ul>
    </div>
  );
}
