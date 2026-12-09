import { request } from './client.js';

const qs = (obj = {}) => {
  const s = new URLSearchParams(Object.entries(obj).filter(([, v]) => v)).toString();
  return s ? `?${s}` : '';
};

export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  signup: (data) => request('/auth/signup', { method: 'POST', body: data }),
  dentists: () => request('/auth/dentists'),
};

export const patientApi = {
  list: (search = '') => request(`/patients${qs({ search })}`),
  create: (data) => request('/patients', { method: 'POST', body: data }),
  update: (id, data) => request(`/patients/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/patients/${id}`, { method: 'DELETE' }),
};

export const appointmentApi = {
  list: (filters) => request(`/appointments${qs(filters)}`),
  get: (id) => request(`/appointments/${id}`),
  create: (data) => request('/appointments', { method: 'POST', body: data }),
  update: (id, data) => request(`/appointments/${id}`, { method: 'PUT', body: data }),
  setStatus: (id, status) => request(`/appointments/${id}/status`, { method: 'PATCH', body: { status } }),
  cancel: (id) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  remove: (id) => request(`/appointments/${id}`, { method: 'DELETE' }),
};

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
