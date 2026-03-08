import { memo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useFavorites from '../hooks/useFavorites';
import { downloadWallpaper } from '../utils/downloadWallpaper';

const RESOLUTION_COLORS = {
  '8K': 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300',
  '5K': 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  '4K': 'bg-primary/10 text-primary',
  '2K': 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
  'HD': 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
};

/**
 * WallpaperCard - Renders a single wallpaper in the grid.
 * Memoized to prevent unnecessary re-renders.
 */
const WallpaperCard = memo(({ wallpaper, style }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { handleFavorite, isFavorited } = useFavorites();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const favorited = isFavorited(wallpaper._id);
  const resColor = RESOLUTION_COLORS[wallpaper.resolution] || RESOLUTION_COLORS['HD'];

  const onFavClick = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    await handleFavorite(wallpaper._id, e);
  };

  const handleClick = () => navigate(`/wallpaper/${wallpaper._id}`);

  return (
    <div
      className="group card p-2.5 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer animate-fade-in"
      style={style}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-label={`View ${wallpaper.title}`}
    >
      {/* Image Container */}
      <div className="relative w-full overflow-hidden rounded-lg" style={{ aspectRatio: '16/10' }}>
        {/* Shimmer skeleton while loading */}
        {!imgLoaded && !imgError && (
          <div
            className="absolute inset-0 shimmer"
            style={{ backgroundColor: wallpaper.color || '#334155' }}
          />
        )}

        {/* Error fallback */}
        {imgError && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ backgroundColor: wallpaper.color || '#334155' }}
          >
            <span className="material-symbols-outlined text-4xl text-white/50">image_not_supported</span>
          </div>
        )}

        {/* Actual image with lazy loading */}
        <img
          src={wallpaper.thumbnailUrl}
          alt={wallpaper.title}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
        />

        {/* Hover overlay with actions */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
          <button
            className="bg-white/20 backdrop-blur-md text-white p-2.5 rounded-full hover:bg-white/30 transition-colors"
            onClick={(e) => { e.stopPropagation(); handleClick(); }}
            aria-label="Preview"
          >
            <span className="material-symbols-outlined text-lg">visibility</span>
          </button>
          <button
            className="bg-primary text-white p-2.5 rounded-full hover:scale-110 transition-transform"
            onClick={async (e) => {
              e.stopPropagation();
              try {
                await downloadWallpaper(wallpaper);
              } catch (error) {
                console.error('Failed to download wallpaper:', error);
              }
            }}
            aria-label="Download"
          >
            <span className="material-symbols-outlined text-lg">download</span>
          </button>
        </div>

        {/* Resolution badge */}
        <div className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-black/50 backdrop-blur-sm text-white`}>
          {wallpaper.resolution}
        </div>

        {/* Premium badge */}
        {wallpaper.isPremium && (
          <div className="absolute top-2.5 right-10 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white uppercase">
            PRO
          </div>
        )}

        {/* Favorite button */}
        <button
          className={`absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-sm transition-all duration-200 ${
            favorited
              ? 'bg-red-500 text-white scale-110'
              : 'bg-black/40 text-white hover:bg-red-500'
          }`}
          onClick={onFavClick}
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span
            className="material-symbols-outlined text-base"
            style={{ fontVariationSettings: favorited ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>
      </div>

      {/* Card Footer */}
      <div className="pt-2.5 pb-1 px-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate leading-tight">
          {wallpaper.title}
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {wallpaper.category}
          </p>
          {wallpaper.tags?.slice(0, 1).map((tag) => (
            <span key={tag} className="text-xs text-slate-400 dark:text-slate-500 truncate">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

WallpaperCard.displayName = 'WallpaperCard';
export default WallpaperCard;
