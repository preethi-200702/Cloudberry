import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const persistSession = useCallback((nextToken, nextUser) => {
    setStoredToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setError(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const existingToken = getStoredToken();
      if (!existingToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const data = await authApi.getMe(existingToken);
        if (isMounted && data?.user) {
          setToken(existingToken);
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          setStoredToken(null);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      setAuthLoading(true);
      setError(null);
      try {
        const data = await authApi.register({ name, email, password });
        persistSession(data.token, data.user);
        return data;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistSession]
  );

  const login = useCallback(
    async ({ email, password }) => {
      setAuthLoading(true);
      setError(null);
      try {
        const data = await authApi.login({ email, password });
        persistSession(data.token, data.user);
        return data;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setAuthLoading(false);
      }
    },
    [persistSession]
  );

  const refreshUser = useCallback(async () => {
    const existingToken = getStoredToken();
    if (!existingToken) return null;

    const data = await authApi.getMe(existingToken);
    if (data?.user) {
      setUser(data.user);
    }
    return data?.user || null;
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    loading,
    authLoading,
    error,
    clearError,
    register,
    login,
    logout,
    refreshUser,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
