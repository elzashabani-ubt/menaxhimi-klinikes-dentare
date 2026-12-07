const AppError = require('../utils/AppError');

exports.notFound = (req, res, next) => next(new AppError(`Rruga ${req.originalUrl} nuk ekziston`, 404));

exports.errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Gabim i brendshem i serverit' : err.message,
  });
};
