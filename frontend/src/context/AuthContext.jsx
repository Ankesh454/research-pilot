import { useCallback, useEffect, useRef, useState } from "react";
import { AuthContext } from "./contexts";
import { setUnauthorizedHandler } from "../api/axios";
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from "../api/auth.api";
import { useToast } from "../hooks/useToast";

const statusFromError = (error) => error.response?.status === 401 ? "unauthenticated" : "unavailable";
let initialSessionRequest = null;

const getInitialSession = () => {
  if (!initialSessionRequest) {
    initialSessionRequest = fetchCurrentUser().finally(() => {
      initialSessionRequest = null;
    });
  }
  return initialSessionRequest;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState("initializing");
  const { showToast } = useToast();
  const generationRef = useRef(0);
  const hasNotifiedExpiryRef = useRef(false);

  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.VITE_AUTH_DIAGNOSTICS === "true") {
      console.info("[auth] initialization-state", { state: authStatus });
    }
  }, [authStatus]);

  const refreshUser = useCallback(async () => {
    const generation = ++generationRef.current;
    setAuthStatus("initializing");
    try {
      const response = await fetchCurrentUser();
      if (generation !== generationRef.current) return null;
      setUser(response.data || null);
      setAuthStatus(response.data ? "authenticated" : "unauthenticated");
      hasNotifiedExpiryRef.current = false;
      return response.data || null;
    } catch (error) {
      if (generation === generationRef.current) {
        setUser(null);
        setAuthStatus(statusFromError(error));
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const generation = ++generationRef.current;
    getInitialSession()
      .then((response) => {
        if (!active || generation !== generationRef.current) return;
        setUser(response.data || null);
        setAuthStatus(response.data ? "authenticated" : "unauthenticated");
        hasNotifiedExpiryRef.current = false;
      })
      .catch((error) => {
        if (!active || generation !== generationRef.current) return;
        setUser(null);
        setAuthStatus(statusFromError(error));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((reason = "session-invalid") => {
      generationRef.current += 1;
      setUser(null);
      setAuthStatus("unauthenticated");
      if (!hasNotifiedExpiryRef.current) {
        hasNotifiedExpiryRef.current = true;
        if (import.meta.env.DEV || import.meta.env.VITE_AUTH_DIAGNOSTICS === "true") {
          console.info("[auth] session-ended", { reason });
        }
        showToast({
          type: "warning",
          title: "Session expired",
          message: "Please sign in again to continue.",
        });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [showToast]);

  const login = useCallback(async (credentials) => {
    const generation = ++generationRef.current;
    setAuthStatus("initializing");
    try {
      await loginUser(credentials);
      // The response body alone is not proof that the browser stored cookies.
      // Verify the cookie-backed session before allowing protected navigation.
      const response = await fetchCurrentUser();
      if (generation !== generationRef.current) throw new Error("Authentication attempt superseded");
      setUser(response.data || null);
      setAuthStatus(response.data ? "authenticated" : "unauthenticated");
      hasNotifiedExpiryRef.current = false;
      if (!response.data) throw new Error("Session verification failed");
      return response;
    } catch (error) {
      if (generation === generationRef.current) {
        setUser(null);
        setAuthStatus(statusFromError(error));
      }
      throw error;
    }
  }, []);

  const register = useCallback((payload) => registerUser(payload), []);

  const logout = useCallback(async () => {
    generationRef.current += 1;
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setAuthStatus("unauthenticated");
      hasNotifiedExpiryRef.current = false;
    }
  }, []);

  const isLoading = authStatus === "initializing";
  return (
    <AuthContext.Provider value={{
      user,
      authStatus,
      isAuthenticated: authStatus === "authenticated" && Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
