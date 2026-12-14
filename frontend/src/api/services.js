import { request } from './client.js';

const qs = (obj = {}) => {
  const s = new URLSearchParams(Object.entries(obj).filter(([, v]) => v)).toString();
  return s ? `?${s}` : '';
};

export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  signup: (data) => request('/auth/signup', { method: 'POST', body: data }),
  dentists: () => request('/auth/dentists'),
  me: () => request('/auth/me'),
  updateMe: (data) => request('/auth/me', { method: 'PUT', body: data }),
  changePassword: (data) => request('/auth/password', { method: 'PUT', body: data }),
  forgot: (email) => request('/auth/forgot', { method: 'POST', body: { email } }),
  reset: (data) => request('/auth/reset', { method: 'POST', body: data }),

};

export const patientApi = {
  list: (search = '') => request(`/patients${qs({ search })}`),
  create: (data) => request('/patients', { method: 'POST', body: data }),
  update: (id, data) => request(`/patients/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/patients/${id}`, { method: 'DELETE' }),
};

export const appointmentApi = {
  list: (filters) => request(`/appointments${qs(filters)}`),
  freeSlots: (params) => request(`/appointments/free-slots${qs(params)}`),
  get: (id) => request(`/appointments/${id}`),
  create: (data) => request('/appointments', { method: 'POST', body: data }),
  update: (id, data) => request(`/appointments/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) => request(`/appointments/${id}/status`, { method: 'PATCH', body: { status } }),
  cancel: (id) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  remove: (id) => request(`/appointments/${id}`, { method: 'DELETE' }),
  treatments: (id) => request(`/appointments/${id}/treatments`),
  addTreatment: (id, data) => request(`/appointments/${id}/treatments`, { method: 'POST', body: data }),
  removeTreatment: (id, tid) => request(`/appointments/${id}/treatments/${tid}`, { method: 'DELETE' }),
};

export const invoiceApi = {
  list: (filters) => request(`/invoices${qs(filters)}`),
  get: (id) => request(`/invoices/${id}`),
  create: (data) => request('/invoices', { method: 'POST', body: data }),
  pay: (id, data) => request(`/invoices/${id}/payments`, { method: 'POST', body: data }),
  remove: (id) => request(`/invoices/${id}`, { method: 'DELETE' }),
};

export const reportApi = { get: (range) => request(`/reports${qs(range)}`) };

export const dashboardApi = { stats: () => request('/dashboard/stats') };

export const userApi = {
  list: () => request('/users'),
  create: (data) => request('/users', { method: 'POST', body: data }),
  update: (id, data) => request(`/users/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/users/${id}`, { method: 'DELETE' }),
};

export const serviceApi = {
  list: () => request('/services'),
  listAll: () => request('/services/manage'),
  create: (data) => request('/services', { method: 'POST', body: data }),
  update: (id, data) => request(`/services/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/services/${id}`, { method: 'DELETE' }),
};

export const inventoryApi = {
  list: () => request('/inventory'),
  create: (data) => request('/inventory', { method: 'POST', body: data }),
  update: (id, data) => request(`/inventory/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/inventory/${id}`, { method: 'DELETE' }),
};

export const reviewApi = {
  publicList: () => request('/reviews/public'),
  list: () => request('/reviews'),
  create: (data) => request('/reviews', { method: 'POST', body: data }),
  update: (id, data) => request(`/reviews/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
  mine: () => request('/reviews/mine'),
  saveMine: (data) => request('/reviews/mine', { method: 'POST', body: data }),
    removeMine: (id) => request(`/reviews/mine/${id}`, { method: 'DELETE' }),
};

export const contactApi = {
  send: (data) => request('/contact', { method: 'POST', body: data }),
  list: () => request('/contact'),
  remove: (id) => request(`/contact/${id}`, { method: 'DELETE' }),
};

export const settingsApi = {
  get: () => request('/settings'),
  update: (data) => request('/settings', { method: 'PUT', body: data }),
};

export const equipmentApi = {
  list: () => request('/equipment'),
  listAll: () => request('/equipment/manage'),
  create: (data) => request('/equipment', { method: 'POST', body: data }),
  update: (id, data) => request(`/equipment/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/equipment/${id}`, { method: 'DELETE' }),
};

export const faqApi = {
  list: () => request('/faqs'),
  listAll: () => request('/faqs/manage'),
  create: (data) => request('/faqs', { method: 'POST', body: data }),
  update: (id, data) => request(`/faqs/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/faqs/${id}`, { method: 'DELETE' }),
};

export const publicApi = {
  stats: () => request('/public/stats'),
  team: () => request('/public/team'),
};

export const prescriptionApi = {
  list: (filters) => request(`/prescriptions${qs(filters)}`),
  create: (data) => request('/prescriptions', { method: 'POST', body: data }),
  remove: (id) => request(`/prescriptions/${id}`, { method: 'DELETE' }),
    myPatients: () => request('/prescriptions/patients'),
};