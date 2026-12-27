import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('taskflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      const networkErr = new Error(
        error.code === 'ECONNABORTED'
          ? 'Request timed out. Please check your connection and try again.'
          : 'Unable to reach the server. Please make sure the backend is running.'
      );
      networkErr.isNetworkError = true;
      return Promise.reject(networkErr);
    }

    const { status, data } = error.response;

    if (status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('taskflow_token');
        localStorage.removeItem('taskflow_user');
        window.dispatchEvent(new CustomEvent('taskflow:unauthorized'));
      }
    }

    const apiErr = new Error(data?.message || 'An unexpected error occurred.');
    apiErr.status = status;
    apiErr.fieldErrors = data?.errors || null;
    return Promise.reject(apiErr);
  }
);

export default api;
