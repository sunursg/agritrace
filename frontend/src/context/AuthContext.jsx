import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

export const getHomeRouteForUser = (user) => {
  if (!user) return '/login';
  if (user.role === 'ADMIN') return '/admin/dashboard';
  if (user.role === 'PETANI') {
    return user.status === 'ACTIVE' ? '/petani/dashboard' : '/petani/status-verifikasi';
  }
  return '/';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agritrace_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('agritrace_token') || null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('agritrace_token')));

  const saveSession = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('agritrace_token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      localStorage.setItem('agritrace_user', JSON.stringify(newUser));
      setUser(newUser);
    }
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('agritrace_token');
    localStorage.removeItem('agritrace_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('agritrace_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const res = await authApi.me();
      saveSession(activeToken, res.data);
      return res.data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [saveSession, clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('agritrace:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('agritrace:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    const { token: jwtToken, user: loggedInUser } = res.data;
    saveSession(jwtToken, loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    clearSession();
  };

  const updateUserState = (updatedUser) => {
    localStorage.setItem('agritrace_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
        refreshUser,
        updateUserState,
        getHomeRouteForUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
};
