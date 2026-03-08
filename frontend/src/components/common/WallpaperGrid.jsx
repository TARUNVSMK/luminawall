import WallpaperCard from './WallpaperCard';
import LoadingSpinner from './LoadingSpinner';

// Skeleton card for loading state
function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="skeleton w-full aspect-[16/10] rounded-lg" />
      <div className="px-1 flex items-center justify-between">
        <div className="flex-1">
          <div className="skeleton h-4 w-3/4 rounded mb-2" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </div>
        <div className="skeleton w-6 h-6 rounded-full ml-2" />
      </div>
    </div>
  );
}

export default function WallpaperGrid({
  wallpapers,
  loading,
  error,
  onFavoriteToggle,
  hasMore,
  onLoadMore,
  emptyMessage = 'No wallpapers found',
}) {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-slate-600 mb-4">
          error_outline
        </span>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">{error}</p>
      </div>
    );
  }

  if (!loading && wallpapers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-slate-600 mb-4">
          image_search
        </span>
        <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {wallpapers.map((wallpaper) => (
          <WallpaperCard
            key={wallpaper._id}
            wallpaper={wallpaper}
            onFavoriteToggle={onFavoriteToggle}
          />
        ))}
        {/* Skeleton cards while loading more */}
        {loading && wallpapers.length > 0 &&
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={`skel-${i}`} />)
        }
      </div>

      {/* Initial loading skeletons */}
      {loading && wallpapers.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Load More Button */}
      {!loading && hasMore && (
        <div className="flex justify-center mt-10">
          <button
            onClick={onLoadMore}
            className="flex items-center gap-2 px-8 py-3 border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:border-primary hover:text-primary transition-all duration-200"
          >
            Load More Wallpapers
            <span className="material-symbols-outlined text-xl">expand_more</span>
          </button>
        </div>
      )}

      {/* Loading spinner for pagination */}
      {loading && wallpapers.length > 0 && (
        <div className="flex justify-center mt-8">
          <LoadingSpinner size="sm" />
        </div>
      )}
    </div>
  );
}
