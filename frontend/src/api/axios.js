import axios from 'axios';

export const BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getProductImageUrl(filename) {
  if (!filename) return 'https://via.placeholder.com/240x180?text=PapuaCraft';
  return `${BASE_URL}/uploads/${filename}`;
}

export default api;