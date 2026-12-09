import { useEffect, useId, useRef, useState } from 'react';

// Rrumbullakon maksimumin ne nje vlere te lexueshme (p.sh. 17.432 -> 20.000)
const niceMax = (v) => {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const f = v / pow;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
};

export default function AreaChart({ data, color = '#4f46e5', format = (v) => v, height = 230 }) {
  const gid = useId().replace(/:/g, '');
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  const [W, setW] = useState(560);
  // gjeresia reale e kontejnerit, qe teksti te mos zvogelohet ne kolona te ngushta
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = height, padL = 46, padR = 14, padT = 16, padB = 30;
  const cw = W - padL - padR, ch = H - padT - padB;
  const n = data.length;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const empty = data.every((d) => d.value === 0);

  const x = (i) => padL + (n === 1 ? cw / 2 : (i * cw) / (n - 1));
  const y = (v) => padT + ch - (v / max) * ch;
  const pts = data.map((d, i) => [x(i), y(d.value)]);

  // kurbe e lemuar (Catmull-Rom) me kufizim qe te mos zbrese nen zero
  const clampY = (v) => Math.min(padT + ch, Math.max(padT, v));
  let line = '';
  pts.forEach((p, i) => {
    if (i === 0) { line = `M${p[0]},${p[1]}`; return; }
    const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] || p;
    const c1 = [p1[0] + (p[0] - p0[0]) / 6, clampY(p1[1] + (p[1] - p0[1]) / 6)];
    const c2 = [p[0] - (p3[0] - p1[0]) / 6, clampY(p[1] - (p3[1] - p1[1]) / 6)];
    line += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p[0]},${p[1]}`;
  });
  const area = n ? `${line} L${pts[n - 1][0]},${padT + ch} L${pts[0][0]},${padT + ch} Z` : '';
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const every = Math.ceil(n / Math.max(2, Math.floor(W / 90)));
  const h = hover != null ? data[hover] : null;

  return (
    <div className="area-chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".32" />
            <stop offset="100%" stopColor={color} stopOpacity=".03" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t * max)} y2={y(t * max)} stroke="#e5e7eb" strokeDasharray={t ? '3 4' : undefined} />
            <text x={padL - 8} y={y(t * max) + 4} textAnchor="end" fontSize="11" fill="#6b7280">{format(Math.round(t * max * 100) / 100)}</text>
          </g>
        ))}
        {!empty && <path d={area} fill={`url(#${gid})`} />}
        {!empty && <path d={line} fill="none" stroke={color} strokeWidth="2.500" strokeLinecap="round" />}
        {data.map((d, i) => (
          <g key={d.label + i}>
            {i % every === 0 && <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#6b7280">{d.label}</text>}
            {!empty && <circle cx={x(i)} cy={y(d.value)} r={hover === i ? 5 : 3} fill="#fff" stroke={color} strokeWidth="2" />}
            <rect x={x(i) - cw / n / 2} y={padT} width={cw / n} height={ch} fill="transparent" onMouseEnter={() => setHover(i)} onTouchStart={() => setHover(i)} />
          </g>
        ))}
        {h && !empty && (() => {
          const tx = Math.min(W - 84, Math.max(padL, x(hover) - 40));
          return (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={padT} y2={padT + ch} stroke={color} strokeOpacity=".25" />
              <rect x={tx} y={Math.max(2, y(h.value) - 44)} width="80" height="34" rx="7" fill="#0f172a" />
              <text x={tx + 40} y={Math.max(2, y(h.value) - 44) + 14} textAnchor="middle" fontSize="10" fill="#94a3b8">{h.label}</text>
              <text x={tx + 40} y={Math.max(2, y(h.value) - 44) + 28} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{format(h.value)}</text>
            </g>
          );
        })()}
      </svg>
      {empty && <p className="chart-empty">Nuk ka të dhëna për këtë periudhë</p>}
    </div>
  );
}