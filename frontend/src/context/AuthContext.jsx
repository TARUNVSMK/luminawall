import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(new Set());

  const persistUser = useCallback((nextUser) => {
    if (nextUser) {
      localStorage.setItem('luminawall_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('luminawall_user');
    }
  }, []);

  // Restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('luminawall_token');
    const savedUser = localStorage.getItem('luminawall_user');
    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setFavorites(new Set(parsed.favorites || []));
      } catch {
        logout();
      }
    }
    setLoading(false);
  }, []);

  // Listen for auth:logout event (triggered by API interceptor on 401)
  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  const login = useCallback(async (identifier, password) => {
    const res = await authAPI.login({ identifier, password });
    const { token, user: userData } = res.data;
    localStorage.setItem('luminawall_token', token);
    persistUser(userData);
    setUser(userData);
    setFavorites(new Set(userData.favorites || []));
    return userData;
  }, [persistUser]);

  const register = useCallback(async (username, email, password) => {
    const res = await authAPI.register({ username, email, password });
    const { token, user: userData } = res.data;
    localStorage.setItem('luminawall_token', token);
    persistUser(userData);
    setUser(userData);
    setFavorites(new Set());
    return userData;
  }, [persistUser]);

  const logout = useCallback(() => {
    localStorage.removeItem('luminawall_token');
    persistUser(null);
    setUser(null);
    setFavorites(new Set());
  }, [persistUser]);

  const updateFavorites = useCallback((favoriteIds) => {
    const nextFavorites = [...new Set(favoriteIds || [])];
    setFavorites(new Set(nextFavorites));
    setUser((currentUser) => {
      if (!currentUser) return currentUser;
      const nextUser = { ...currentUser, favorites: nextFavorites };
      persistUser(nextUser);
      return nextUser;
    });
  }, [persistUser]);

  const toggleFavorite = useCallback((wallpaperId) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(wallpaperId)) {
        next.delete(wallpaperId);
      } else {
        next.add(wallpaperId);
      }
      const nextFavorites = Array.from(next);
      setUser((currentUser) => {
        if (!currentUser) return currentUser;
        const nextUser = { ...currentUser, favorites: nextFavorites };
        persistUser(nextUser);
        return nextUser;
      });
      return next;
    });
  }, [persistUser]);

  const isFavorited = useCallback((wallpaperId) => favorites.has(wallpaperId), [favorites]);
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        favorites,
        toggleFavorite,
        updateFavorites,
        isFavorited,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
