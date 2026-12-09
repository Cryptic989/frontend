const TOKEN_KEY = 'cdac_cms_token';
const USER_KEY = 'cdac_cms_user';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message =
      (payload && payload.message) ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

export const authApi = {
  login: (body) => apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/api/auth/me'),
  changePassword: (body) =>
    apiRequest('/api/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),
};

export const coursesApi = {
  list: () => apiRequest('/api/courses'),
  currentBatch: () => apiRequest('/api/batches/current'),
  batchStudents: (batchId) => apiRequest(`/api/batches/${batchId}/students`),
};

export const registrationsApi = {
  submit: (body) => apiRequest('/api/registrations', { method: 'POST', body: JSON.stringify(body) }),
  list: () => apiRequest('/api/registrations'),
  approve: (id) => apiRequest(`/api/registrations/${id}/approve`, { method: 'PATCH' }),
  reject: (id) => apiRequest(`/api/registrations/${id}/reject`, { method: 'PATCH' }),
};

export const studentsApi = {
  list: () => apiRequest('/api/students'),
  getProfile: (rollNo) => apiRequest(`/api/students/${encodeURIComponent(rollNo)}/profile`),
  updateProfile: (rollNo, body) =>
    apiRequest(`/api/students/${encodeURIComponent(rollNo)}/profile`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
};

export const attendanceApi = {
  list: (rollNo) =>
    apiRequest(rollNo ? `/api/attendance?rollNo=${encodeURIComponent(rollNo)}` : '/api/attendance'),
  upsert: (body) => apiRequest('/api/attendance', { method: 'POST', body: JSON.stringify(body) }),
};

export const materialsApi = {
  list: (q = '') =>
    apiRequest(q ? `/api/materials?q=${encodeURIComponent(q)}` : '/api/materials'),
  issue: (body) => apiRequest('/api/materials', { method: 'POST', body: JSON.stringify(body) }),
  markReturned: (id) => apiRequest(`/api/materials/${id}/return`, { method: 'PATCH' }),
};

export const resourcesApi = {
  listDesktops: () => apiRequest('/api/resources/desktops'),
  createDesktop: (body) =>
    apiRequest('/api/resources/desktops', { method: 'POST', body: JSON.stringify(body) }),
  listLaptops: () => apiRequest('/api/resources/laptops'),
  createLaptop: (body) =>
    apiRequest('/api/resources/laptops', { method: 'POST', body: JSON.stringify(body) }),
};

export const placementApi = {
  list: (rollNo) =>
    apiRequest(rollNo ? `/api/placement?rollNo=${encodeURIComponent(rollNo)}` : '/api/placement'),
  evaluate: (body) =>
    apiRequest('/api/placement/evaluate', { method: 'POST', body: JSON.stringify(body) }),
  updateStatus: (id, body) =>
    apiRequest(`/api/placement/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
};

export const systemConfigApi = {
  get: () => apiRequest('/api/system-config'),
  update: (key, configValue) =>
    apiRequest(`/api/system-config/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ configValue: String(configValue) }),
    }),
};

export const feedbackApi = {
  submit: (body) => apiRequest('/api/feedback', { method: 'POST', body: JSON.stringify(body) }),
  summary: () => apiRequest('/api/feedback/summary'),
};
