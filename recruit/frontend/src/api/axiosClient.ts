import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types/auth.types';

const TOKEN_STORAGE_KEY = 'reshire_jwt';
const USER_STORAGE_KEY = 'reshire_user';

export const axiosClient = axios.create({
  baseURL: '/api',
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      if (path !== '/login' && path !== '/register') {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.validationErrors) {
      const details = Object.entries(data.validationErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
      if (details) return details;
    }
    if (data?.message) return data.message;
    if (error.response?.status === 404) return 'Endpoint or resource not found (make sure backend Slice 6 is implemented if calling screening APIs).';
    if (error.response?.status === 403) return 'You do not have permission to perform this action.';
    if (error.message) return error.message;
  }
  return fallback;
}

export { TOKEN_STORAGE_KEY, USER_STORAGE_KEY };
