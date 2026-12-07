const AppError = require('../utils/AppError');

// Kufizim i thjeshte ne memorie: max kerkesa per IP brenda nje dritareje kohe
module.exports = ({ windowMs, max }) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(req.ip, recent);
    if (recent.length > max) return next(new AppError('Shume kerkesa, provo perseri me vone', 429));
    next();
  };
};
