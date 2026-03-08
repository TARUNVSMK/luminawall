import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { favoritesAPI } from '../services/api';

/**
 * Hook to handle adding/removing favorites with optimistic UI updates.
 */
const useFavorites = () => {
  const { user, isFavorited, toggleFavorite } = useAuth();

  const handleFavorite = useCallback(
    async (wallpaperId, e) => {
      if (e) e.stopPropagation();
      if (!user) return false; // Signal: redirect to login

      const wasAdded = !isFavorited(wallpaperId);

      // Optimistic update
      toggleFavorite(wallpaperId);

      try {
        if (wasAdded) {
          await favoritesAPI.add(wallpaperId);
        } else {
          await favoritesAPI.remove(wallpaperId);
        }
        return true;
      } catch (err) {
        // Rollback on failure
        toggleFavorite(wallpaperId);
        console.error('Favorite action failed:', err);
        return false;
      }
    },
    [user, isFavorited, toggleFavorite]
  );

  return { handleFavorite, isFavorited };
};

export default useFavorites;
