const RESOLUTIONS = ['HD', '2K', '4K', '5K', '8K'];

const CATEGORY_ICONS = {
  Abstract: 'blur_on',
  Animals: 'pets',
  Anime: 'animation',
  Aerial: 'flight',
  Cars: 'directions_car',
  City: 'location_city',
  Forest: 'forest',
  Gaming: 'sports_esports',
  Minimal: 'gesture',
  Mountains: 'landscape',
  Movies: 'movie',
  Nature: 'eco',
  Ocean: 'waves',
  Space: 'rocket_launch',
  Spiritual: 'self_improvement',
  Tech: 'memory',
};

/**
 * CategoryFilter - Horizontal scrollable filter pills for categories and resolutions.
 */
const CategoryFilter = ({
  categories = [],
  activeCategory,
  activeResolution,
  isPremium,
  onCategoryChange,
  onResolutionChange,
  onPremiumChange,
}) => {
  return (
    <div className="space-y-4">
      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => onCategoryChange(null)}
          className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            !activeCategory
              ? 'bg-primary text-white shadow-md'
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-primary hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-base">grid_view</span>
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(activeCategory === cat ? null : cat)}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-md'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-primary hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-base">{CATEGORY_ICONS[cat] || 'image'}</span>
            {cat}
          </button>
        ))}
      </div>

      {/* Resolution & Premium filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">Resolution:</span>
        {RESOLUTIONS.map((res) => (
          <button
            key={res}
            onClick={() => onResolutionChange(activeResolution === res ? null : res)}
            className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeResolution === res
                ? 'bg-primary text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-primary/10 hover:text-primary'
            }`}
          >
            {res}
          </button>
        ))}
        <button
          onClick={() => onPremiumChange(!isPremium)}
          className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ml-auto ${
            isPremium
              ? 'bg-amber-500 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-amber-100 hover:text-amber-600'
          }`}
        >
          <span className="material-symbols-outlined text-sm">star</span>
          Premium
        </button>
      </div>
    </div>
  );
};

export default CategoryFilter;
