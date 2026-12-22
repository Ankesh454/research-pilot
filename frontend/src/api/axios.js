import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "" : "http://localhost:5001");
const API_BASE_URL = `${configuredApiUrl.replace(/\/+$/, "").replace(/\/api$/i, "")}/api`;

// Callback registered by AuthContext to handle expired sessions globally
let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 180000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    // Trigger expired-session cleanup for 401s on authenticated endpoints,
    // skipping /auth/me (initial session check) and /auth/login|/auth/register.
    const isAuthCheckOrLogin =
      requestUrl.includes("/auth/me") ||
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthCheckOrLogin && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }

    return Promise.reject(error);
  }
);

export default api;
