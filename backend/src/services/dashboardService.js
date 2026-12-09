const repo = require('../repositories/dashboardRepository');
const appointmentService = require('./appointmentService');

const toNum = (rows) => rows.map((r) => ({ ...r, count: Number(r.count) }));

exports.getStats = async (user) => {
  const dentistId = user.role === 'dentist' ? user.id : null;
  const finance = user.role === 'admin' || user.role === 'receptionist';

  const [status, services, monthly, totals, recent, revenueMonthly, growth] = await Promise.all([
    repo.statusCounts(dentistId), repo.serviceCounts(dentistId), repo.monthlyCounts(dentistId), repo.totals(dentistId),
    appointmentService.recent(user),
    finance ? repo.revenueMonthly() : [],
    dentistId ? { monthly: [], before: 0 } : repo.patientGrowth(),
  ]);

  const nums = Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, Number(v)]));
  if (!finance) { delete nums.revenue; delete nums.due; }

  return {
    status: toNum(status),
    services: toNum(services),
    monthly: toNum(monthly),
    totals: nums,
    recent,
    revenueMonthly: revenueMonthly.map((r) => ({ ym: r.ym, total: Number(r.total) })),
    patientGrowth: { before: growth.before, monthly: toNum(growth.monthly) },
  };
};