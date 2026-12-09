const repo = require('../repositories/dashboardRepository');
const appointmentService = require('./appointmentService');

const toNum = (rows) => rows.map((r) => ({ ...r, count: Number(r.count) }));

exports.getStats = async () => {
  const [status, services, monthly, totals, recent, revenue, growth, money] = await Promise.all([
    repo.statusCounts(), repo.serviceCounts(), repo.monthlyCounts(), repo.totals(), appointmentService.recent(),
    repo.revenueMonthly(), repo.patientsMonthly(), repo.money(),
  ]);
  return {
    status: toNum(status),
    services: toNum(services),
    monthly: toNum(monthly),
    totals: Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, Number(v)])),
    recent,
    revenue: toNum(revenue),
    growth: toNum(growth),
    money: Object.fromEntries(Object.entries(money).map(([k, v]) => [k, Number(v)])),
  };
};
