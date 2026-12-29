import axios from 'axios';

export function normalizeApiBaseUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  // Collapse accidentally duplicated /api/v1/api/v1 segments
  const deduped = trimmed.replace(/(\/api\/v1)+$/i, '/api/v1');
  if (deduped.endsWith('/api/v1')) return deduped;
  if (deduped.endsWith('/api')) return `${deduped}/v1`;
  return `${deduped}/api/v1`;
}

const rawEnvUrl = import.meta.env.VITE_API_URL;
export const API_BASE_URL = rawEnvUrl
  ? normalizeApiBaseUrl(rawEnvUrl)
  : import.meta.env.DEV
    ? '/api/v1'
    : '';

export const isApiConfigured = Boolean(API_BASE_URL);

export const TOKEN_KEY = 'autoverse_token';

const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  // Allow generous timeout for Render Free-tier cold starts
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  if (!isApiConfigured) {
    return Promise.reject(
      Object.assign(
        new Error(
          'Backend API URL is not configured. Set VITE_API_URL in your hosting environment variables.'
        ),
        { code: 'ERR_API_NOT_CONFIGURED' }
      )
    );
  }
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        // Clear stale token if server rejected it
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (payload) => api.patch('/users/me', payload),
};

export const vehicleAPI = {
  list: (params) => api.get('/vehicles', { params }),
  summary: () => api.get('/vehicles/summary'),
  getById: (id) => api.get(`/vehicles/${id}`),
  create: (payload) => api.post('/vehicles', payload),
  update: (id, payload) => api.patch(`/vehicles/${id}`, payload),
  remove: (id) => api.delete(`/vehicles/${id}`),
  getReviews: (id) => api.get(`/vehicles/${id}/reviews`),
  createReview: (id, payload) => api.post(`/vehicles/${id}/reviews`, payload),
};

export const brandAPI = {
  list: (params) => api.get('/brands', { params }),
  getById: (id) => api.get(`/brands/${id}`),
  create: (payload) => api.post('/brands', payload),
  update: (id, payload) => api.patch(`/brands/${id}`, payload),
  remove: (id) => api.delete(`/brands/${id}`),
};

export const reviewAPI = {
  mine: () => api.get('/reviews/mine'),
  update: (id, payload) => api.patch(`/reviews/${id}`, payload),
  remove: (id) => api.delete(`/reviews/${id}`),
};

export const favouriteAPI = {
  list: () => api.get('/favourites'),
  add: (vehicleId) => api.post('/favourites', { vehicleId }),
  remove: (vehicleId) => api.delete(`/favourites/${vehicleId}`),
};

export const comparisonAPI = {
  list: () => api.get('/comparisons'),
  save: (payload) => api.post('/comparisons', payload),
  remove: (id) => api.delete(`/comparisons/${id}`),
};

export const recommendationAPI = {
  generate: (payload) => api.post('/recommendations', payload),
};

export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload),
  reviews: (params) => api.get('/admin/reviews', { params }),
  moderateReview: (id, moderationStatus) => api.patch(`/admin/reviews/${id}`, { moderationStatus }),
  messages: () => api.get('/admin/messages'),
};

export const contactAPI = {
  submit: (payload) => api.post('/contact', payload),
};

export default api;
