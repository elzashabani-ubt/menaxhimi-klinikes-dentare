import { useEffect, useState } from 'react';
import { publicApi } from '../api/services.js';
import Counter from './Counter.jsx';

export default function StatsStrip() {
  const [s, setS] = useState(null);
  useEffect(() => { publicApi.stats().then(setS).catch(() => {}); }, []);
  if (!s) return null;

  const items = [
    { value: s.patients, label: 'Pacientë të regjistruar', suffix: '' },
    { value: s.dentists, label: 'Dentistë të specializuar', suffix: '' },
    { value: s.completed, label: 'Trajtime të kryera', suffix: '' },
    ...(s.rating ? [{ value: s.rating, label: 'Vlerësim mesatar', suffix: ' ★', decimals: 1 }] : []),
  ];

  return (
    <div className="stats-strip">
      {items.map((i) => (
        <div key={i.label}>
          <b><Counter to={i.value} decimals={i.decimals || 0} suffix={i.suffix} /></b>
          <span>{i.label}</span>
        </div>
      ))}
    </div>
  );
}