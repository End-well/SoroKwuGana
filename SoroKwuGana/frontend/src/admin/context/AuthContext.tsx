import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import type { AdminUser } from '../types';

interface AuthCtx {
  user: AdminUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (u: AdminUser) => void;
}

const AuthContext = createContext<AuthCtx>({
  user: null, token: null,
  login: async () => {},
  logout: () => {},
  setUser: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AdminUser | null>(() => {
    try { return JSON.parse(localStorage.getItem('admin_user') ?? 'null'); } catch { return null; }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));

  // Keep localStorage in sync whenever token changes
  useEffect(() => {
    if (token) localStorage.setItem('admin_token', token);
    else localStorage.removeItem('admin_token');
  }, [token]);

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = data;
    setToken(t);
    setUserState(u);
    localStorage.setItem('admin_token', t);
    localStorage.setItem('admin_user', JSON.stringify(u));
  };

  const logout = () => {
    setToken(null);
    setUserState(null);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  };

  const setUser = (u: AdminUser) => {
    setUserState(u);
    localStorage.setItem('admin_user', JSON.stringify(u));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
