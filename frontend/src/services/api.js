import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with credentials
const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true
});

// Auth API calls
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  checkAuth: () => api.get('/auth/check-auth'),
  getCurrentUser: () => api.get('/auth/me')
};

// Task API calls
export const taskAPI = {
  createTask: (data) => api.post('/tasks', data),
  getTasks: (filters = {}) => api.get('/tasks', { params: filters }),
  getTask: (id) => api.get(`/tasks/${id}`),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`)
};

export default api;
