/**
 * SkeletonCard - Loading placeholder that matches WallpaperCard dimensions.
 */
const SkeletonCard = () => (
  <div className="card p-2.5">
    <div className="rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shimmer" style={{ aspectRatio: '16/10' }} />
    <div className="pt-2.5 pb-1 px-1 space-y-2">
      <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full shimmer w-3/4" />
      <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full shimmer w-1/2" />
    </div>
  </div>
);

export default SkeletonCard;
