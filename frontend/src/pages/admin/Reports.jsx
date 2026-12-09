import { useEffect, useState } from 'react';
import { dashboardApi } from '../../api/services.js';
import { series } from '../../components/LineChart.jsx';
import { fmtMoney } from '../../utils.js';

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { dashboardApi.stats().then(setStats).catch((e) => setError(e.message)); }, []);
  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Duke ngarkuar...</p>;

  const revenue = series(stats.revenue);
  const visits = series(stats.monthly);
  const patients = series(stats.growth, true);

  return (
    <div className="card">
      <h4>Raporti i 12 muajve të fundit</h4>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Muaji</th><th>Termine</th><th>Pacientë gjithsej</th><th>Të ardhura</th></tr></thead>
          <tbody>
            {revenue.map((r, i) => (
              <tr key={r.label}><td>{r.label}</td><td>{visits[i].value}</td><td>{patients[i].value}</td><td>{fmtMoney(r.value)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
