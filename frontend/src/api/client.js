const BASE = '/api';

export async function request(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && token && !path.startsWith('/auth/')) {
    // token i skaduar
    localStorage.clear();
    window.location.href = '/login';
    return null;
  }
  if (!res.ok) throw new Error(json.message || 'Gabim ne server');
  return json.data;
}
