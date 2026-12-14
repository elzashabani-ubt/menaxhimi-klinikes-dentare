import { useEffect, useState } from 'react';
import { publicApi } from '../api/services.js';
import Counter from './Counter.jsx';

export default function StatsStrip() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    publicApi
      .stats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setStats(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading || !stats) return null;

  const items = [
    {
      key: 'patients',
      value: Number(stats.patients ?? 0),
      label: 'Pacientë të regjistruar',
      suffix: '',
      decimals: 0,
    },
    {
      key: 'dentists',
      value: Number(stats.dentists ?? 0),
      label: 'Dentistë të specializuar',
      suffix: '',
      decimals: 0,
    },
    {
      key: 'completed',
      value: Number(stats.completed ?? 0),
      label: 'Trajtime të kryera',
      suffix: '',
      decimals: 0,
    },
    ...(Number(stats.rating) > 0
      ? [
          {
            key: 'rating',
            value: Number(stats.rating),
            label: 'Vlerësim mesatar',
            suffix: ' ★',
            decimals: 1,
          },
        ]
      : []),
  ];

  return (
    <div className="stats-strip" aria-label="Statistikat e klinikës">
      {items.map((item) => (
        <div key={item.key}>
          <b>
            <Counter
              to={item.value}
              decimals={item.decimals}
              suffix={item.suffix}
            />
          </b>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
