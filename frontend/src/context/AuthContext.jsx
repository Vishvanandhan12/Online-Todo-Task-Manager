import { createContext, useCallback, useEffect, useState } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    if (nextToken) {
      setToken(nextToken);
      localStorage.setItem(TOKEN_KEY, nextToken);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const existingToken = localStorage.getItem(TOKEN_KEY);
      if (!existingToken) {
        if (active) setInitializing(false);
        return;
      }

      try {
        const profile = await authService.getProfile();
        if (active) {
          persistSession(profile, existingToken);
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    }

    verifySession();

    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('taskflow:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
    };
  }, [logout, persistSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      persistSession(data.user, data.token);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      persistSession(data.user, data.token);
      return data.user;
    },
    [persistSession]
  );

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        initializing,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
