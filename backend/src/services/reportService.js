const repo = require('../repositories/reportRepository');
const AppError = require('../utils/AppError');

const num = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' && v !== '' && !Number.isNaN(Number(v)) && !/[A-Za-z]/.test(v) ? Number(v) : v]));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

exports.build = async ({ from, to }) => {
  const now = new Date();
  const end = to || iso(now);
  const start = from || iso(new Date(now.getFullYear(), now.getMonth() - 11, 1));
  if (!ISO.test(start) || !ISO.test(end)) throw new AppError('Data e pavlefshme (formati YYYY-MM-DD)', 400);
  if (start > end) throw new AppError('Data e fillimit duhet te jete para datës së mbarimit', 400);

  const [kpis, revenueMonthly, byService, byDentist, topPatients, status, outstanding] = await Promise.all([
    repo.kpis(start, end), repo.revenueMonthly(start, end), repo.byService(start, end),
    repo.byDentist(start, end), repo.topPatients(start, end), repo.statusCounts(start, end), repo.outstanding(),
  ]);
  return {
    range: { from: start, to: end },
    kpis: num(kpis),
    revenueMonthly: revenueMonthly.map(num),
    byService: byService.map(num),
    byDentist: byDentist.map(num),
    topPatients: topPatients.map(num),
    status: status.map(num),
    outstanding: outstanding.map(num),
  };
};