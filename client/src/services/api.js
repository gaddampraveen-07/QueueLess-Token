import axios from 'axios';

const api = axios.create({
baseURL: 'https://queueless-token.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('queueless_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if invalid or expired (except on login or health endpoints)
      if (
        !error.config.url.includes('/auth/login') &&
        !error.config.url.includes('/auth/register') &&
        !error.config.url.includes('/auth/forgot-password') &&
        !error.config.url.includes('/auth/reset-password')
      ) {
        localStorage.removeItem('queueless_token');
        localStorage.removeItem('queueless_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
