import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/portfolioApi.js';
import { getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await authApi.getMe();
      setAdmin(profile);
    } catch {
      setStoredToken(null);
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    setStoredToken(res.token);
    setAdmin(res.admin);
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // clear local token regardless
    }
    setStoredToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, isAuthenticated: Boolean(admin), login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
