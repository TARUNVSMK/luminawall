import WallpaperCard from './WallpaperCard';
import SkeletonCard from './SkeletonCard';

/**
 * WallpaperGrid - Responsive masonry-like grid of wallpaper cards.
 * Renders real cards + skeleton placeholders during loading.
 */
const WallpaperGrid = ({ wallpapers, isLoading, skeletonCount = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {wallpapers.map((w, i) => (
        <WallpaperCard
          key={w._id}
          wallpaper={w}
          style={{ animationDelay: `${Math.min(i * 0.04, 0.4)}s`, opacity: 0 }}
        />
      ))}
      {isLoading && Array.from({ length: skeletonCount }).map((_, i) => (
        <SkeletonCard key={`sk-${i}`} />
      ))}
    </div>
  );
};

export default WallpaperGrid;
