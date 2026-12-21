import api from "./axios";

/**
 * Register a new user account.
 * Backend: POST /api/auth/register -> { data: user }
 */
export const registerUser = async ({ name, email, password }) => {
  const response = await api.post("/auth/register", { name, email, password });
  return response.data;
};

/**
 * Sign in and receive an HTTP-only accessToken cookie.
 * Backend: POST /api/auth/login -> { data: user }
 */
export const loginUser = async ({ email, password }) => {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
};

/**
 * Fetch the currently authenticated user from the session cookie.
 * Backend: GET /api/auth/me -> { data: user }
 */
export const fetchCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

/**
 * Clear the HTTP-only accessToken cookie on the server.
 * Backend: POST /api/auth/logout
 */
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};
