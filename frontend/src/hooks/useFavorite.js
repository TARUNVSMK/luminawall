import { useCallback } from 'react';
import { favoritesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Hook for toggling wallpaper favorites with optimistic updates
 */
export function useFavorite() {
  const { isAuthenticated, user, updateFavorites } = useAuth();

  const isFavorited = useCallback(
    (wallpaperId) => {
      if (!user?.favorites) return false;
      return user.favorites.some(
        (id) => (id._id || id).toString() === wallpaperId.toString()
      );
    },
    [user]
  );

  const toggleFavorite = useCallback(
    async (wallpaperId) => {
      if (!isAuthenticated) return { requiresAuth: true };

      try {
        const res = await favoritesAPI.toggle(wallpaperId);
        const { isFavorited: newState, favoritesCount } = res.data;

        // Update favorites list in auth context
        if (user?.favorites) {
          let newFavorites;
          if (newState) {
            newFavorites = [...user.favorites, wallpaperId];
          } else {
            newFavorites = user.favorites.filter(
              (id) => (id._id || id).toString() !== wallpaperId.toString()
            );
          }
          updateFavorites(newFavorites);
        }

        return { isFavorited: newState, favoritesCount };
      } catch (error) {
        throw error;
      }
    },
    [isAuthenticated, user, updateFavorites]
  );

  return { isFavorited, toggleFavorite };
}
