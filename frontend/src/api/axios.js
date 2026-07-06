import axios from 'axios';

// In production set VITE_API_URL to the backend API base (e.g. https://pizzacraft-api.onrender.com/api).
// In dev it falls back to '/api', which the Vite dev server proxies to the local backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
