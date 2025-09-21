// src/services/axios.js
import axios from "axios";

const baseURL = "https://shoe-e-commerce-website-backend.onrender.com/api";

/**
 * axios instance for JWT flows (access + refresh)
 * - auto-attaches access token from localStorage
 * - auto-refreshes access token on 401 (calls /auth/token/refresh/)
 * - queues requests while refresh is in progress
 * - exposes helpers: setAuthTokenPair({access,refresh}), clearAuthTokens(), getTokens()
 */

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/* ---------- simple token storage utilities ---------- */
export function getAccessToken() {
  return localStorage.getItem("access_token");
}
export function getRefreshToken() {
  return localStorage.getItem("refresh_token");
}
export function setAuthTokenPair({ access, refresh }) {
  if (access) localStorage.setItem("access_token", access);
  if (refresh) localStorage.setItem("refresh_token", refresh);
  if (access) api.defaults.headers.common.Authorization = `Bearer ${access}`;
}
export function clearAuthTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  delete api.defaults.headers.common.Authorization;
}

/* ensure axios always attaches current access token */
api.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  const access = getAccessToken();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
}, (err) => Promise.reject(err));

/* ---------- Refresh logic with queue to avoid duplicate refresh calls ---------- */
let isRefreshing = false;
let failedQueue = []; // array of { resolve, reject, config }

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
    } else {
      config.headers = config.headers || {};
      if (token) config.headers.Authorization = `Bearer ${token}`;
      resolve(api(config));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    // If no response or not 401 → reject normally
    if (!err.response) return Promise.reject(err);
    const status = err.response.status;

    // Avoid infinite loop for refresh endpoint or if originalRequest._retry flag set
    if (status !== 401 || originalRequest._retry) {
      return Promise.reject(err);
    }

    // Mark the original request to avoid re-trying again later
    originalRequest._retry = true;

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      // No refresh token available, clear tokens and reject
      clearAuthTokens();
      return Promise.reject(err);
    }

    if (isRefreshing) {
      // Queue the request and return a promise which will be resolved after refresh
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject, config: originalRequest });
      });
    }

    isRefreshing = true;

    try {
      // Call refresh endpoint (adjust path if yours differs)
      const refreshResponse = await axios.post(
        (baseURL || "") + "/auth/token/refresh/",
        { refresh: refreshToken },
        { headers: { "Content-Type": "application/json", Accept: "application/json" }, timeout: 15000 }
      );

      const newAccess = refreshResponse?.data?.access;
      const newRefresh = refreshResponse?.data?.refresh || refreshToken; // server may or may not return new refresh

      if (!newAccess) {
        throw new Error("No access token in refresh response");
      }

      // Save tokens and set default header
      setAuthTokenPair({ access: newAccess, refresh: newRefresh });

      // Process queued requests
      processQueue(null, newAccess);

      // retry original request with new token
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return api(originalRequest);
    } catch (refreshErr) {
      // Refresh failed: clear tokens, reject queued requests
      processQueue(refreshErr, null);
      clearAuthTokens();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
