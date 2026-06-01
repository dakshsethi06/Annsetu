import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/farmer/profile');
export const updateProfile = (data) => API.put('/farmer/profile', data);
export const changePassword = (data) => API.put('/farmer/password', data);

export default API;
