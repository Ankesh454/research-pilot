import { useCallback, useEffect, useRef, useState } from "react";
import { AuthContext } from "./contexts";
import { setUnauthorizedHandler } from "../api/axios";
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth.api";
import { useToast } from "../hooks/useToast";

// Context defined in ./contexts.js for React Fast Refresh compatibility

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();
  const hasNotifiedExpiryRef = useRef(false);

  // Restore session from HTTP-only cookie on initial page load
  const refreshUser = useCallback(async () => {
    try {
      const response = await fetchCurrentUser();
      setUser(response.data || null);
      hasNotifiedExpiryRef.current = false;
      return response.data || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetchCurrentUser()
      .then((response) => {
        if (ignore) return;
        setUser(response.data || null);
        hasNotifiedExpiryRef.current = false;
      })
      .catch(() => {
        if (!ignore) setUser(null);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Clear user state if any protected API call returns 401 (expired cookie)
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser((currentUser) => {
        if (currentUser && !hasNotifiedExpiryRef.current) {
          hasNotifiedExpiryRef.current = true;
          showToast({
            type: "warning",
            title: "Session expired",
            message: "Please sign in again to continue.",
          });
        }
        return null;
      });
    });

    return () => setUnauthorizedHandler(null);
  }, [showToast]);

  const login = useCallback(async (credentials) => {
    const response = await loginUser(credentials);
    setUser(response.data);
    hasNotifiedExpiryRef.current = false;
    return response;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await registerUser(payload);
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      hasNotifiedExpiryRef.current = false;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
