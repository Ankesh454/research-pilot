import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5001");
const API_BASE_URL = `${configuredApiUrl.replace(/\/+$/, "").replace(/\/api$/i, "")}/api`;

let unauthorizedHandler = null;
let refreshPromise = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 180000,
  headers: { "Content-Type": "application/json" },
});

const authDiagnostic = (event, details) => {
  if (import.meta.env.DEV || import.meta.env.VITE_AUTH_DIAGNOSTICS === "true") {
    console.info("[auth]", event, {
      ...details,
      origin: typeof window !== "undefined" ? window.location.origin : null,
    });
  }
};

const excludedFromRefresh = (url = "") =>
  /\/auth\/(login|register|logout|refresh)(?:\?|$)/i.test(url);

api.interceptors.response.use(
  (response) => {
    const url = response.config?.url || "";
    if (/\/auth\/(login|me|refresh|logout)(?:\?|$)/i.test(url)) {
      authDiagnostic("response", { endpoint: url, status: response.status });
    }
    return response;
  },
  async (error) => {
    const config = error.config;
    const url = config?.url || "";
    const status = error.response?.status;

    if (status === 401 && !config?._skipAuthRefresh && !config?._authRetry && !excludedFromRefresh(url)) {
      config._authRetry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post("/auth/refresh", {}, { _skipAuthRefresh: true })
            .finally(() => { refreshPromise = null; });
        }
        await refreshPromise;
        return api(config);
      } catch (refreshError) {
        const refreshStatus = refreshError.response?.status;
        authDiagnostic("refresh-failed", { status: refreshStatus || "network-error" });
        // Only a definitive rejection of the refresh credential invalidates the
        // session. Network errors and 5xx responses leave auth state intact.
        if (refreshStatus === 401 && typeof unauthorizedHandler === "function") {
          unauthorizedHandler("refresh-rejected");
        }
        return Promise.reject(refreshError);
      }
    }

    if (status === 401 && config?._authRetry && !config?._skipAuthRefresh && typeof unauthorizedHandler === "function") {
      unauthorizedHandler("request-rejected-after-refresh");
    }
    if (status === 401 && /\/auth\/me(?:\?|$)/i.test(url)) {
      authDiagnostic("verification-failed", { status });
    }
    if (/\/auth\/(login|register|logout|refresh)(?:\?|$)/i.test(url)) {
      authDiagnostic("request-failed", { endpoint: url, status: status || "network-error" });
    }
    return Promise.reject(error);
  }
);

export default api;
