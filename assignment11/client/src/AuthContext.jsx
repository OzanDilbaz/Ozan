import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginUser, registerUser } from './api/auth.js';
import { setAuthToken, setUnauthorizedHandler } from './api/request.js';

const STORAGE_KEY = 'reading_list_session';
const AuthContext = createContext(null);

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.token === 'string' && parsed.user && typeof parsed.user === 'object') {
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const stored = loadStoredSession();
    setAuthToken(stored ? stored.token : null);
    return stored;
  });
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setSession(null);
    setSessionMessage(message);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession('Your session has expired. Please log in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const data = await loginUser(email, password);
    const nextSession = { token: data.token, user: data.user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setAuthToken(nextSession.token);
    setSession(nextSession);
    setSessionMessage('');
    return data.user;
  }, []);

  const register = useCallback(async (email, password) => {
    const createdUser = await registerUser(email, password);
    return createdUser;
  }, []);

  const logout = useCallback(() => {
    clearSession('');
  }, [clearSession]);

  const value = {
    user: session?.user || null,
    token: session?.token || null,
    sessionMessage,
    clearSessionMessage: () => setSessionMessage(''),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
