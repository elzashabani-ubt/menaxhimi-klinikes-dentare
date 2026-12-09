const repo = require('../repositories/publicRepository');

exports.stats = async () => {
  const s = await repo.stats();
  return {
    patients: Number(s.patients), dentists: Number(s.dentists), completed: Number(s.completed),
    services: Number(s.services), rating: s.rating === null ? null : Number(s.rating),
  };
};

exports.team = () => repo.team();