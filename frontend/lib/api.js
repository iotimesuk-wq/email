import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Projects
export const projectsAPI = {
  getAll: () => api.get('/projects'),
  getOne: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

// Domains
export const domainsAPI = {
  analyze: (domain) => api.get(`/domains/analyze/${domain}`),
  getOverview: (domain) => api.get(`/domains/${domain}/overview`),
  getBacklinks: (domain, params) => api.get(`/domains/${domain}/backlinks`, { params }),
  getPages: (domain, params) => api.get(`/domains/${domain}/pages`, { params }),
};

// Keywords
export const keywordsAPI = {
  search: (query, limit = 50) => api.get('/keywords/search', { params: { q: query, limit } }),
  analyze: (keyword) => api.post('/keywords/analyze', { keyword }),
  getIdeas: (seed, limit = 50) => api.get('/keywords/ideas', { params: { seed, limit } }),
  getForProject: (projectId) => api.get(`/keywords/projects/${projectId}/keywords`),
  addToProject: (projectId, keyword) => api.post(`/keywords/projects/${projectId}/keywords`, { keyword }),
};

// Backlinks
export const backlinksAPI = {
  get: (params) => api.get('/backlinks', { params }),
  getReferringDomains: (domain) => api.get('/backlinks/referring-domains', { params: { domain } }),
  getAnchors: (domain) => api.get('/backlinks/anchors', { params: { domain } }),
};

// Audits
export const auditsAPI = {
  create: (projectId) => api.post('/audits', { projectId }),
  getOne: (id) => api.get(`/audits/${id}`),
  getForProject: (projectId) => api.get(`/audits/project/${projectId}`),
};

// Rankings
export const rankingsAPI = {
  get: (params) => api.get('/rankings', { params }),
  getForProject: (projectId, days = 30) => api.get(`/rankings/project/${projectId}`, { params: { days } }),
};

export default api;
