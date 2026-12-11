import axios from 'axios';

const localHostname =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? window.location.hostname
    : null;

const defaultApiUrl = localHostname
  ? `http://${localHostname}:5000/api`
  : '/api';

export const API_BASE_URL = import.meta.env.VITE_API_URL || defaultApiUrl;

export const SOCKET_BASE_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
    ? window.location.origin
    : 'http://localhost:5000');

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'SahulatWeb',
  },
});

let authHooks = {
  getAccessToken: () => null,
  refreshAccessToken: async () => null,
  onAuthFailure: () => {},
};

let refreshPromise = null;

export function configureAuthTransport(hooks) {
  authHooks = {
    getAccessToken: hooks?.getAccessToken || (() => null),
    refreshAccessToken: hooks?.refreshAccessToken || (async () => null),
    onAuthFailure: hooks?.onAuthFailure || (() => {}),
  };
}

api.interceptors.request.use((config) => {
  const token = authHooks.getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AUTH_BYPASS_PATHS = [
  '/auth/login',
  '/auth/signup',
  '/auth/admin-signup',
  '/auth/refresh',
  '/auth/logout',
];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const url = String(originalRequest?.url || '');

    const isAuthBypass = AUTH_BYPASS_PATHS.some((path) => url.includes(path));
    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthBypass) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = authHooks.refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const nextToken = await refreshPromise;
        if (nextToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
          return api(originalRequest);
        }
      } catch {
        // Fall through to auth failure handler
      }
      authHooks.onAuthFailure();
    }
    return Promise.reject(error);
  }
);
