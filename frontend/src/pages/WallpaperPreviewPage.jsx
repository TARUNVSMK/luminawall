import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { wallpaperAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useFavorites from '../hooks/useFavorites';
import { downloadWallpaper } from '../utils/downloadWallpaper';

const WallpaperPreviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { handleFavorite, isFavorited } = useFavorites();

  const [wallpaper, setWallpaper] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [related, setRelated] = useState([]);

  const favorited = wallpaper ? isFavorited(wallpaper._id) : false;

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchWallpaper = async () => {
      setIsLoading(true);
      setImgLoaded(false);
      try {
        const res = await wallpaperAPI.getById(id);
        const w = res.data.data;
        setWallpaper(w);

        // Fetch related (same category)
        const relRes = await wallpaperAPI.getByCategory(w.category, { limit: 6, page: 1 });
        setRelated(relRes.data.data.filter((r) => r._id !== id).slice(0, 4));
      } catch (err) {
        setError('Wallpaper not found.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchWallpaper();
  }, [id]);

  const handleDownload = useCallback(async () => {
    if (!wallpaper || isDownloading) return;

    setDownloadError('');
    setIsDownloading(true);

    try {
      await downloadWallpaper(wallpaper);
    } catch (err) {
      console.error('Failed to download wallpaper:', err);
      setDownloadError('Download failed. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  }, [wallpaper, isDownloading]);

  useEffect(() => {
    if (!wallpaper || searchParams.get('download') !== 'true') return;

    handleDownload().finally(() => {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('download');
      setSearchParams(nextParams, { replace: true });
    });
  }, [wallpaper, searchParams, setSearchParams, handleDownload]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        {/* Skeleton */}
        <div className="w-full aspect-video bg-slate-200 dark:bg-slate-800 rounded-2xl shimmer mb-6" />
        <div className="flex gap-4">
          <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded shimmer" />
          <div className="h-8 w-32 bg-slate-200 dark:bg-slate-800 rounded shimmer" />
        </div>
      </div>
    );
  }

  if (error || !wallpaper) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
        <span className="material-symbols-outlined text-6xl text-slate-300 mb-4">broken_image</span>
        <h2 className="text-2xl font-bold mb-2">Wallpaper Not Found</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={() => navigate(-1)} className="btn-primary">Go Back</button>
      </div>
    );
  }

  const dimensionLabel = wallpaper.width && wallpaper.height
    ? `${wallpaper.width.toLocaleString()} × ${wallpaper.height.toLocaleString()}`
    : wallpaper.resolution;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary transition-colors mb-6 text-sm font-medium"
      >
        <span className="material-symbols-outlined text-xl">arrow_back</span>
        Back
      </button>

      {/* Main image */}
      <div className="relative w-full overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800 mb-6 shadow-2xl">
        {!imgLoaded && (
          <div
            className="absolute inset-0 shimmer"
            style={{ paddingBottom: '56.25%', backgroundColor: wallpaper.color }}
          />
        )}
        <img
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          className={`w-full max-h-[80vh] object-contain transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          onError={(e) => { e.target.src = wallpaper.thumbnailUrl; setImgLoaded(true); }}
        />

        {/* Overlay buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={(e) => { if (!user) return navigate('/login'); handleFavorite(wallpaper._id, e); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md font-semibold text-sm transition-all ${
              favorited
                ? 'bg-red-500 text-white'
                : 'bg-black/40 text-white hover:bg-red-500'
            }`}
          >
            <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: favorited ? "'FILL' 1" : "'FILL' 0" }}>
              favorite
            </span>
            {favorited ? 'Saved' : 'Save'}
          </button>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary backdrop-blur-md text-white font-semibold text-sm hover:bg-primary-dark transition-all disabled:cursor-not-allowed disabled:opacity-70"
          >
            <span className="material-symbols-outlined text-base">download</span>
            {isDownloading ? 'Downloading...' : 'Download'}
          </button>
        </div>

        {/* Resolution badge */}
        <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-bold uppercase tracking-wider">
          {wallpaper.resolution}
        </div>
        {wallpaper.isPremium && (
          <div className="absolute top-12 left-4 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold uppercase">
            PREMIUM
          </div>
        )}
      </div>

      {/* Info + actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Left: Details */}
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-slate-100 mb-2">{wallpaper.title}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
            by <span className="font-semibold text-slate-700 dark:text-slate-300">{wallpaper.photographer || 'Unknown'}</span>
            {' · '}{wallpaper.category}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {wallpaper.tags?.map((tag) => (
              <Link
                key={tag}
                to={`/search?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm hover:bg-primary/10 hover:text-primary transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="btn-primary flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="material-symbols-outlined text-xl">download</span>
              {isDownloading ? 'Downloading...' : `Download ${wallpaper.resolution}`}
            </button>
            <button
              onClick={(e) => { if (!user) return navigate('/login'); handleFavorite(wallpaper._id, e); }}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all ${
                favorited
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                  : 'btn-ghost'
              }`}
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: favorited ? "'FILL' 1" : "'FILL' 0" }}>
                favorite
              </span>
              {favorited ? 'Remove from Favorites' : 'Add to Favorites'}
            </button>
          </div>
          {downloadError && (
            <p className="mt-3 text-sm text-red-500 dark:text-red-400">{downloadError}</p>
          )}
        </div>

        {/* Right: Stats */}
        <div className="card p-5 space-y-4 h-fit">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm uppercase tracking-wider">Details</h3>
          {[
            { icon: 'aspect_ratio', label: 'Resolution', value: wallpaper.resolution },
            { icon: 'straighten', label: 'Dimensions', value: dimensionLabel },
            { icon: 'category', label: 'Category', value: wallpaper.category },
            { icon: 'visibility', label: 'Views', value: (wallpaper.views || 0).toLocaleString() },
            { icon: 'download', label: 'Downloads', value: (wallpaper.downloads || 0).toLocaleString() },
            { icon: 'event', label: 'Added', value: new Date(wallpaper.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) },
          ].map(({ icon, label, value }) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span className="material-symbols-outlined text-base">{icon}</span>
                {label}
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Related wallpapers */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-display font-bold mb-5 text-slate-900 dark:text-slate-100">
            More {wallpaper.category} Wallpapers
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((w) => (
              <Link
                key={w._id}
                to={`/wallpaper/${w._id}`}
                className="group relative overflow-hidden rounded-xl aspect-video bg-slate-200 dark:bg-slate-800 hover:ring-2 hover:ring-primary transition-all"
              >
                <img
                  src={w.thumbnailUrl}
                  alt={w.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end p-2">
                  <p className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity truncate">
                    {w.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default WallpaperPreviewPage;
