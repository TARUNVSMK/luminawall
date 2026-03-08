import { useState, useRef, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavorite } from '../../hooks/useFavorite';
import { useAuth } from '../../context/AuthContext';

const WallpaperCard = memo(function WallpaperCard({ wallpaper, onFavoriteToggle }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [favoriting, setFavoriting] = useState(false);
  const imgRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toggleFavorite } = useFavorite();

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && imgRef.current) {
          imgRef.current.src = wallpaper.thumbnailUrl || wallpaper.imageUrl;
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '200px', threshold: 0.01 }
    );

    if (imgRef.current) observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [wallpaper]);

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (favoriting) return;
    setFavoriting(true);

    try {
      const result = await toggleFavorite(wallpaper._id);
      if (onFavoriteToggle) {
        onFavoriteToggle(wallpaper._id, result.isFavorited);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    } finally {
      setFavoriting(false);
    }
  };

  const handlePreviewClick = (e) => {
    e.stopPropagation();
    navigate(`/wallpaper/${wallpaper._id}`);
  };

  const handleCardClick = () => {
    navigate(`/wallpaper/${wallpaper._id}`);
  };

  // Resolution badge color
  const resolutionColor = {
    HD: 'bg-slate-700/80',
    '2K': 'bg-blue-700/80',
    '4K': 'bg-blue-600/80',
    '5K': 'bg-purple-700/80',
    '8K': 'bg-primary/80',
  }[wallpaper.resolution] || 'bg-slate-700/80';

  return (
    <div
      className="group flex flex-col gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
      onClick={handleCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[16/10] bg-slate-200 dark:bg-slate-800 rounded-lg overflow-hidden">
        {/* Skeleton loader */}
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 skeleton rounded-lg" />
        )}

        {/* Wallpaper image */}
        {!imgError ? (
          <img
            ref={imgRef}
            alt={wallpaper.title}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imgLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            } ${hovered ? 'scale-105' : 'scale-100'}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => { setImgError(true); setImgLoaded(true); }}
          />
        ) : (
          // Fallback for failed images
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800">
            <span className="material-symbols-outlined text-3xl text-slate-400">image</span>
            <span className="text-xs text-slate-400 mt-1">Image unavailable</span>
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3">
          <button
            onClick={handlePreviewClick}
            className="bg-white/20 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/40 transition-colors"
            title="Preview"
          >
            <span className="material-symbols-outlined text-lg">visibility</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Download triggers navigation to preview with download action
              navigate(`/wallpaper/${wallpaper._id}?download=true`);
            }}
            className="bg-primary text-white p-3 rounded-full hover:scale-110 transition-transform"
            title="Download"
          >
            <span className="material-symbols-outlined text-lg">download</span>
          </button>
        </div>

        {/* Resolution Badge */}
        <div className={`absolute top-3 left-3 ${resolutionColor} backdrop-blur-md text-white px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider`}>
          {wallpaper.resolution}
        </div>

        {/* Premium Badge */}
        {wallpaper.isPremium && (
          <div className="absolute top-3 right-3 bg-amber-500/90 backdrop-blur-md text-white px-2 py-0.5 rounded-full text-xs font-bold">
            PRO
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-1 flex items-center justify-between">
        <div className="min-w-0 flex-1 mr-2">
          <p className="text-slate-900 dark:text-slate-100 text-sm font-bold leading-tight truncate">
            {wallpaper.title}
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 font-medium truncate">
            {wallpaper.category}
            {wallpaper.tags?.length > 0 && ` • ${wallpaper.tags[0]}`}
          </p>
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          disabled={favoriting}
          className={`flex-shrink-0 p-1 rounded-full transition-all ${
            wallpaper.isFavorited
              ? 'text-red-500 hover:text-red-600'
              : 'text-slate-400 hover:text-primary'
          } ${favoriting ? 'opacity-50 cursor-not-allowed' : ''}`}
          title={wallpaper.isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span className={`material-symbols-outlined text-xl ${wallpaper.isFavorited ? 'filled' : ''}`}>
            favorite
          </span>
        </button>
      </div>
    </div>
  );
});

export default WallpaperCard;
