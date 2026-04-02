import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT on every request
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('binomi_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// ── AUTH ──────────────────────────────────────────────
export const authAPI = {
  login:    (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  verify:   (data) => API.post('/auth/verify-email', data),
  resend:   (data) => API.post('/auth/resend-code', data),
};

// ── COLOCATION POSTS ──────────────────────────────────
export const colocAPI = {
  getAll:       (params) => API.get('/coloc-posts', { params }),
  getById:      (id)     => API.get(`/coloc-posts/${id}`),
  create:       (data)   => API.post('/coloc-posts', data),
  update:       (id, d)  => API.put(`/coloc-posts/${id}`, d),
  delete:       (id)     => API.delete(`/coloc-posts/${id}`),
  apply:        (id)     => API.post(`/coloc-posts/${id}/apply`),
  getMatches:   ()       => API.get('/coloc-posts/matches'),
};

// ── USERS ─────────────────────────────────────────────
export const userAPI = {
  getMe:          ()     => API.get('/users/me'),
  updateProfile:  (data) => API.put('/users/me/profile', data),
  updatePrefs:    (data) => API.put('/users/me/preferences', data),
  getAll:         ()     => API.get('/admin/users'),
  deleteUser:     (id)   => API.delete(`/admin/users/${id}`),
  toggleActive:   (id)   => API.put(`/admin/users/${id}/toggle`),
};

// ── ADMIN ─────────────────────────────────────────────
export const adminAPI = {
  getStats:       ()     => API.get('/admin/stats'),
  getPosts:       ()     => API.get('/admin/coloc-posts'),
  togglePost:     (id)   => API.put(`/admin/coloc-posts/${id}/toggle`),
  deletePost:     (id)   => API.delete(`/admin/coloc-posts/${id}`),
};

export default API;

// ── TASKS ─────────────────────────────────────────────
export const taskAPI = {
  getAll:  (houseId) => API.get('/tasks', { params: { houseId } }),
  create:  (data)    => API.post('/tasks', data),
  toggle:  (id)      => API.patch(`/tasks/${id}/toggle`),
  update:  (id, d)   => API.put(`/tasks/${id}`, d),
  delete:  (id)      => API.delete(`/tasks/${id}`),
};

// ── CALENDAR ──────────────────────────────────────────
export const calendarAPI = {
  getAll:  (houseId, memberId) => API.get('/calendar', { params: { houseId, memberId } }),
  create:  (data)              => API.post('/calendar', data),
  update:  (id, d)             => API.put(`/calendar/${id}`, d),
  delete:  (id)                => API.delete(`/calendar/${id}`),
};

// ── BUDGET ────────────────────────────────────────────
export const budgetAPI = {
  getAll:   (houseId) => API.get('/budget', { params: { houseId } }),
  create:   (data)    => API.post('/budget', data),
  update:   (id, d)   => API.put(`/budget/${id}`, d),
  delete:   (id)      => API.delete(`/budget/${id}`),
  getStats: (houseId) => API.get('/budget/stats', { params: { houseId } }),
};

// ── MESSAGES ──────────────────────────────────────────
export const messageAPI = {
  getConversations: ()        => API.get('/messages/conversations'),
  getMessages:      (convId)  => API.get(`/messages/${convId}`),
  send:             (data)    => API.post('/messages', data),
  markRead:         (convId)  => API.patch(`/messages/${convId}/read`),
};
