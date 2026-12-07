export default function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 420, H = 220, padL = 28, padB = 36, padT = 10;
  const bw = (W - padL) / data.length;
  const ch = H - padB - padT;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="bars">
      {[0, 0.5, 1].map((t) => {
        const y = padT + ch - t * ch;
        return (
          <g key={t}>
            <line x1={padL} x2={W} y1={y} y2={y} stroke="#e5e7eb" />
            <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#6b7280">{Math.round(t * max)}</text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.value / max) * ch;
        const x = padL + i * bw + bw * 0.2;
        return (
          <g key={d.label}>
            <rect x={x} y={padT + ch - h} width={bw * 0.6} height={h} rx="3" fill="#4f46e5" />
            <text x={x + bw * 0.3} y={H - 18} textAnchor="end" fontSize="9" fill="#6b7280"
              transform={`rotate(-45 ${x + bw * 0.3} ${H - 18})`}>{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
