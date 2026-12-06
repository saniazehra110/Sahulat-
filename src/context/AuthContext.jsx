import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, configureAuthTransport } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Access token is kept strictly in React memory (never localStorage or sessionStorage)
  const accessTokenRef = useRef(null);
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const setSession = useCallback((nextToken, nextUser) => {
    accessTokenRef.current = nextToken || null;
    setAccessToken(nextToken || null);
    setUser(nextUser || null);
  }, []);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const response = await api.post('/auth/refresh');
      const { accessToken: nextToken, user: nextUser } = response.data || {};
      if (!nextToken || !nextUser) {
        clearSession();
        return null;
      }
      setSession(nextToken, nextUser);
      return nextToken;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession, setSession]);

  useEffect(() => {
    configureAuthTransport({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken: refreshSession,
      onAuthFailure: clearSession,
    });
  }, [clearSession, refreshSession]);

  useEffect(() => {
    let mounted = true;

    async function initSession() {
      try {
        const response = await api.get('/auth/session');
        if (!mounted) return;
        if (response?.data?.hasSession === true) {
          await refreshSession();
        } else {
          clearSession();
        }
      } catch {
        if (mounted) {
          clearSession();
        }
      } finally {
        if (mounted) {
          setIsInitializing(false);
        }
      }
    }

    initSession();

    return () => {
      mounted = false;
    };
  }, [clearSession, refreshSession]);

  const login = useCallback(
    async ({ email, password }) => {
      const response = await api.post('/auth/login', { email, password });
      const { accessToken: nextToken, user: nextUser } = response.data;
      setSession(nextToken, nextUser);
      return nextUser;
    },
    [setSession]
  );

  const signup = useCallback(
    async ({ fullName, email, password, role, phone, city }) => {
      const response = await api.post('/auth/signup', {
        fullName,
        email,
        password,
        role,
        phone,
        city,
      });
      const { accessToken: nextToken, user: nextUser } = response.data;
      setSession(nextToken, nextUser);
      return nextUser;
    },
    [setSession]
  );

  const adminSignup = useCallback(
    async ({ fullName, email, password, phone, city, adminInviteCode }) => {
      const response = await api.post('/auth/admin-signup', {
        fullName,
        email,
        password,
        phone,
        city,
        adminInviteCode,
      });
      const { accessToken: nextToken, user: nextUser } = response.data;
      setSession(nextToken, nextUser);
      return nextUser;
    },
    [setSession]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const logoutAll = useCallback(async () => {
    try {
      await api.post('/auth/logout-all');
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      isInitializing,
      login,
      signup,
      adminSignup,
      logout,
      logoutAll,
      refreshSession,
    }),
    [
      accessToken,
      adminSignup,
      isInitializing,
      login,
      logout,
      logoutAll,
      refreshSession,
      signup,
      user,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
