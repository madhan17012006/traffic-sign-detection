// ====================================
// frontend/src/services/api.js - API Service
// ====================================
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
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

// Auth services
export const authService = {
  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  
  register: (userData) => 
    api.post('/auth/register', userData),
  
  getProfile: () => 
    api.get('/auth/profile'),
};

// Detection services
export const detectionService = {
  processImage: (formData) => 
    api.post('/detection/process', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  getHistory: (params = {}) => 
    api.get('/detection/history', { params }),
  
  getStats: () => 
    api.get('/detection/stats'),
  
  deleteDetection: (id) => 
    api.delete(`/detection/${id}`),
};

// Export services
export const exportService = {
  exportToExcel: (params = {}) => 
    api.get('/export/excel', { 
      params,
      responseType: 'blob'
    }),
};

export default api;