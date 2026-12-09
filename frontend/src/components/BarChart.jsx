import { useEffect, useRef, useState } from 'react';

export default function BarChart({ data, color = '#4f46e5', format = (v) => v, height = 230 }) {
  const box = useRef(null);
  const [W, setW] = useState(420);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const max = Math.max(1, ...data.map((d) => d.value));
  const H = height, padL = 34, padB = 28, padT = 12;
  const bw = (W - padL) / data.length;
  const ch = H - padB - padT;
  const every = Math.ceil(data.length / Math.max(2, Math.floor(W / 56)));

  return (
    <div ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} className="bars" onMouseLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((t) => {
          const y = padT + ch - t * ch;
          return (
            <g key={t}>
              <line x1={padL} x2={W} y1={y} y2={y} stroke="#e5e7eb" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="11" fill="#6b7280">{format(Math.round(t * max))}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / max) * ch;
          const x = padL + i * bw + bw * 0.18;
          return (
            <g key={d.label + i} onMouseEnter={() => setHover(i)}>
              <title>{`${d.label}: ${format(d.value)}`}</title>
              <rect x={padL + i * bw} y={padT} width={bw} height={ch} fill="transparent" />
              <rect x={x} y={padT + ch - h} width={bw * 0.64} height={Math.max(h, d.value ? 2 : 0)} rx="3" fill={color} opacity={hover === null || hover === i ? 1 : 0.55} />
              {i % every === 0 && <text x={x + bw * 0.32} y={H - 8} textAnchor="middle" fontSize="11" fill="#6b7280">{d.label}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}