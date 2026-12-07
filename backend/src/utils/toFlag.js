// Kthen 0 ose 1 per fushat boolean (checkbox)
module.exports = (v) => (v === false || v === 0 || v === '0' || v === 'false' || v === null || v === '' ? 0 : 1);
