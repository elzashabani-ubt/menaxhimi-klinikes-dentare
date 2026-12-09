import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportApi } from '../../api/services.js';
import AreaChart from '../../components/AreaChart.jsx';
import DonutChart from '../../components/DonutChart.jsx';
import Icon from '../../components/Icon.jsx';
import { STATUS, downloadCsv, fmtDate, fmtMoney, isoDate, monthSeries } from '../../utils.js';

const money0 = (v) => `€${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

const PRESETS = [
  { id: 'month', label: 'Ky muaj', range: (n) => [new Date(n.getFullYear(), n.getMonth(), 1), n] },
  { id: '3m', label: '3 muaj', range: (n) => [new Date(n.getFullYear(), n.getMonth() - 2, 1), n] },
  { id: '12m', label: '12 muaj', range: (n) => [new Date(n.getFullYear(), n.getMonth() - 11, 1), n] },
  { id: 'year', label: 'Ky vit', range: (n) => [new Date(n.getFullYear(), 0, 1), n] },
];

const rangeOf = (id) => PRESETS.find((p) => p.id === id).range(new Date()).map(isoDate);

export default function Reports() {
  const [preset, setPreset] = useState('12m');
  const [[from, to], setRange] = useState(() => rangeOf('12m'));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    reportApi.get({ from, to }).then(setData).catch((e) => setError(e.message));
  }, [from, to]);

  const choose = (id) => { setPreset(id); setRange(rangeOf(id)); };
  const custom = (key) => (e) => {
    setPreset('custom');
    setRange(key === 'from' ? [e.target.value, to] : [from, e.target.value]);
  };

  const exportCsv = () => {
    if (!data) return;
    const k = data.kpis;
    downloadCsv(`raporti-${data.range.from}_${data.range.to}.csv`, [
      ['Raporti i klinikës', `${data.range.from} - ${data.range.to}`], [],
      ['Të ardhura (€)', k.revenue], ['Faturuar (€)', k.billed], ['Borxh i hapur (€)', k.due],
      ['Termine', k.appointments], ['Të përfunduara', k.completed], ['Anuluar / mungoi', k.lost],
      ['Pacientë të rinj', k.new_patients], ['Trajtime', k.treatments], [],
      ['TË ARDHURAT PËR MUAJ'], ['Muaji', 'Shuma (€)'], ...data.revenueMonthly.map((r) => [r.ym, r.total]), [],
      ['SIPAS SHËRBIMIT'], ['Shërbimi', 'Shuma (€)'], ...data.byService.map((r) => [r.name, r.total]), [],
      ['SIPAS DENTISTIT'], ['Dentisti', 'Trajtime të përfunduara', 'Të ardhura (€)'], ...data.byDentist.map((r) => [r.name, r.completed, r.revenue]), [],
      ['PACIENTËT ME SHPENZIMET MË TË MIRA'], ['Pacienti', 'Shuma (€)'], ...data.topPatients.map((r) => [r.name, r.total]), [],
      ['FATURAT E PAPAGUARA'], ['Nr.', 'Pacienti', 'Borxhi (€)'], ...data.outstanding.map((r) => [r.invoice_number, r.patient_name, r.due]),
    ]);
  };

  const series = data ? monthSeries(data.range.from, data.range.to, Object.fromEntries(data.revenueMonthly.map((r) => [r.ym, r.total]))) : [];
  const k = data?.kpis;
  const maxService = data ? Math.max(1, ...data.byService.map((s) => s.total)) : 1;
  const completion = k && k.appointments ? Math.round((k.completed / k.appointments) * 100) : 0;

  return (
    <div className="report">
      <div className="page-title">
        <div><h1>Raportet</h1><p className="muted-l">Të ardhurat, terminet dhe performanca e stafit për periudhën e zgjedhur.</p></div>
        <div className="title-actions">
          <button className="ghost" onClick={exportCsv} disabled={!data}><Icon name="download" size={16} /> Eksporto CSV</button>
          <button className="ghost" onClick={() => window.print()}><Icon name="print" size={16} /> Printo</button>
        </div>
      </div>

      <div className="card filter-card">
        <div className="chips">
          {PRESETS.map((p) => (
            <button key={p.id} className={`chip-btn ${preset === p.id ? 'on' : ''}`} onClick={() => choose(p.id)}>{p.label}</button>
          ))}
        </div>
        <div className="range-inputs">
          <label>Nga <input type="date" value={from} max={to} onChange={custom('from')} /></label>
          <label>Deri <input type="date" value={to} min={from} onChange={custom('to')} /></label>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <div className="loading">Duke llogaritur raportin...</div>}

      {data && (
        <>
          <div className="kpi-grid">
            <div className="kpi good"><small>Të ardhura (paguar)</small><b>{fmtMoney(k.revenue)}</b></div>
            <div className="kpi"><small>Faturuar</small><b>{fmtMoney(k.billed)}</b></div>
            <div className={`kpi ${k.due > 0 ? 'bad' : ''}`}><small>Borxh i hapur</small><b>{fmtMoney(k.due)}</b></div>
            <div className="kpi"><small>Termine</small><b>{k.appointments}</b><em>{completion}% të përfunduara</em></div>
            <div className="kpi"><small>Anuluar / mungoi</small><b>{k.lost}</b></div>
            <div className="kpi"><small>Pacientë të rinj</small><b>{k.new_patients}</b></div>
            <div className="kpi"><small>Trajtime</small><b>{k.treatments}</b></div>
            <div className="kpi"><small>Të ardhura / vizitë</small><b>{fmtMoney(k.completed ? k.revenue / k.completed : 0)}</b><em>mesatarisht</em></div>
          </div>

          <div className="trend-grid">
            <div className="card"><div className="card-head"><h4>Të ardhurat sipas muajit</h4></div><AreaChart data={series} format={money0} /></div>
            <div className="card">
              <h4>Sipas shërbimit</h4>
              {data.byService.length === 0 && <p className="muted">Nuk ka pagesa në këtë periudhë</p>}
              <ul className="hbars">
                {data.byService.map((s) => (
                  <li key={s.name}>
                    <div className="hbar-top"><span>{s.name}</span><b>{fmtMoney(s.total)}</b></div>
                    <div className="hbar"><i style={{ width: `${(s.total / maxService) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="chart-grid">
            <div className="card">
              <h4>Performanca e dentistëve</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Dentisti</th><th>Përfunduar</th><th>Të ardhura</th></tr></thead>
                  <tbody>
                    {data.byDentist.map((d) => <tr key={d.id}><td><b>{d.name}</b></td><td>{d.completed}</td><td>{fmtMoney(d.revenue)}</td></tr>)}
                    {data.byDentist.length === 0 && <tr><td colSpan="3" className="muted">Nuk ka dentistë</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card">
              <h4>Pacientët kryesorë</h4>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Pacienti</th><th>Pagesa</th><th>Shuma</th></tr></thead>
                  <tbody>
                    {data.topPatients.map((p) => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.payments}</td><td>{fmtMoney(p.total)}</td></tr>)}
                    {data.topPatients.length === 0 && <tr><td colSpan="3" className="muted">Nuk ka pagesa</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card">
              <h4>Statusi i termineve</h4>
              <DonutChart data={data.status.map((s) => ({ label: STATUS[s.status]?.label || s.status, value: s.count, color: STATUS[s.status]?.color }))} />
            </div>
          </div>

          <div className="card">
            <div className="toolbar"><h4 className="grow">Faturat e papaguara</h4><Link className="btn-sm" to="/app/invoices">Të gjitha faturat</Link></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Nr.</th><th>Pacienti</th><th>Data</th><th>Shuma</th><th>Paguar</th><th>Borxhi</th></tr></thead>
                <tbody>
                  {data.outstanding.map((i) => (
                    <tr key={i.id}><td>{i.invoice_number}</td><td><b>{i.patient_name}</b></td><td>{fmtDate(i.created_at)}</td>
                      <td>{fmtMoney(i.amount)}</td><td>{fmtMoney(i.paid_amount)}</td><td className="neg">{fmtMoney(i.due)}</td></tr>
                  ))}
                  {data.outstanding.length === 0 && <tr><td colSpan="6" className="muted">Nuk ka borxhe të hapura</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}