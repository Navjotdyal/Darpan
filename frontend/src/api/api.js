import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5001';

export const api = axios.create({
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

// Socket connection
export const socket = io(SOCKET_URL, {
  auth: {
    token: localStorage.getItem('token'),
  },
});

// Auth APIs
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Emissions APIs
export const emissions = {
  getAll: (params) => api.get('/emissions', { params }),
  getById: (id) => api.get(`/emissions/${id}`),
  create: (data) => api.post('/emissions', data),
  update: (id, data) => api.put(`/emissions/${id}`, data),
};

// Dashboard APIs
export const dashboard = {
  getSummary: (params) => api.get('/dashboard/summary', { params }),
  getTrends: (params) => api.get('/dashboard/trends', { params }),
  getComparison: (params) => api.get('/dashboard/comparison', { params }),
  getAlerts: () => api.get('/dashboard/alerts'),
};

// Upload APIs
export const upload = {
  uploadPDF: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ML Service APIs
export const ml = {
  getForecast: (params) => api.get('/ml/forecast', { params }),
  getSuggestions: (params) => api.get('/ml/suggestions', { params }),
};

// Plants APIs
export const plants = {
  getAll: () => api.get('/plants'),
  getById: (id) => api.get(`/plants/${id}`),
  getStats: (id) => api.get(`/plants/${id}/stats`),
  create: (data) => api.post('/plants', data),
  update: (id, data) => api.put(`/plants/${id}`, data),
  delete: (id) => api.delete(`/plants/${id}`),
};

// Alerts APIs
export const alerts = {
  getAll: (params) => api.get('/alerts', { params }),
  getStats: (params) => api.get('/alerts/stats', { params }),
  getById: (id) => api.get(`/alerts/${id}`),
  updateStatus: (id, status) => api.patch(`/alerts/${id}/status`, { status }),
};


