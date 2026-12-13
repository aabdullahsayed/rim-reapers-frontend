import { createContext, useCallback, useEffect, useState } from 'react';
import { tokenStore } from '@/api/client';
import { authApi } from '@/features/auth/authApi';

export const AuthContext = createContext(null);

// Never active in production builds.
const devRole = import.meta.env.DEV ? import.meta.env.VITE_DEV_ROLE : '';
const devUser = devRole ? { name: 'Dev User', roles: [devRole], permissions: [] } : null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(devUser);
  const [loading, setLoading] = useState(!devUser && !!tokenStore.get());

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    if (!devUser && tokenStore.get()) {
      authApi.me().then(setUser).catch(logout).finally(() => setLoading(false));
    }
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const login = async (credentials) => {
    const { token, user } = await authApi.login(credentials);
    tokenStore.set(token);
    setUser(user);
    return user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
