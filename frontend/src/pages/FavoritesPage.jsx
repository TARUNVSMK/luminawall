import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { favoritesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import WallpaperGrid from '../components/WallpaperGrid';

const FavoritesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wallpapers, setWallpapers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchFavorites = async (pg = 1, append = false) => {
    setIsLoading(true);
    try {
      const res = await favoritesAPI.getAll({ page: pg, limit: 20 });
      const { data, pagination: pag } = res.data;
      setWallpapers((prev) => append ? [...prev, ...data] : data);
      setPagination(pag);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchFavorites(1); }, []);

  const handleLoadMore = () => {
    if (!pagination?.hasNext || isLoading) return;
    const next = page + 1;
    setPage(next);
    fetchFavorites(next, true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-slide-up">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-slate-100 flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl text-red-500" style={{ fontVariationSettings: "'FILL' 1" }}>
              favorite
            </span>
            My Favorites
          </h1>
          {!isLoading && (
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {pagination?.totalItems ?? 0} saved wallpapers
            </p>
          )}
        </div>
        <Link to="/" className="btn-ghost flex items-center gap-2 text-sm py-2.5 hidden sm:flex">
          <span className="material-symbols-outlined text-base">add</span>
          Browse More
        </Link>
      </div>

      {/* Grid */}
      <WallpaperGrid wallpapers={wallpapers} isLoading={isLoading} skeletonCount={12} />

      {/* Empty state */}
      {!isLoading && wallpapers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
          <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 rounded-3xl flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-6xl text-red-300 dark:text-red-700">favorite</span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3 text-slate-700 dark:text-slate-300">No favorites yet</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-8">
            Browse wallpapers and tap the heart icon to save your favorites here.
          </p>
          <Link to="/" className="btn-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-xl">explore</span>
            Start Exploring
          </Link>
        </div>
      )}

      {/* Load more */}
      {pagination?.hasNext && !isLoading && (
        <div className="flex justify-center mt-10">
          <button onClick={handleLoadMore} className="btn-ghost flex items-center gap-2">
            Load More
            <span className="material-symbols-outlined">expand_more</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
