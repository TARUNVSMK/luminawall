import { useState, useEffect, useCallback, useRef } from 'react';
import { wallpaperAPI } from '../services/api';
import SearchBar from '../components/SearchBar';
import WallpaperGrid from '../components/WallpaperGrid';
import CategoryFilter from '../components/CategoryFilter';
import Footer from '../components/Footer';

const FALLBACK_HERO = 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(37, 99, 235, 0.65))';

const HomePage = () => {
  const [wallpapers, setWallpapers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitial, setIsInitial] = useState(true);
  const [filters, setFilters] = useState({ category: null, resolution: null, isPremium: false });
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroImages, setHeroImages] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const sentinelRef = useRef(null);
  const isLoadingRef = useRef(false);

  // Rotate hero images
  useEffect(() => {
    if (heroImages.length < 2) return undefined;

    const interval = setInterval(() => setHeroIndex((i) => (i + 1) % heroImages.length), 5000);
    return () => clearInterval(interval);
  }, [heroImages]);

  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        const res = await wallpaperAPI.getCategories();
        if (!cancelled) {
          setCategories(res.data.data.map((entry) => entry._id).filter(Boolean));
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch wallpapers
  const fetchWallpapers = useCallback(async (pageNum, currentFilters, reset = false) => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    setIsLoading(true);

    try {
      const params = { page: pageNum, limit: 20, ...currentFilters };
      if (!params.isPremium) delete params.isPremium;
      if (!params.category) delete params.category;
      if (!params.resolution) delete params.resolution;

      const res = await wallpaperAPI.getAll(params);
      const { data, pagination } = res.data;

      setWallpapers((prev) => reset ? data : [...prev, ...data]);
      if (reset) {
        setHeroImages(data.slice(0, 4).map((item) => item.imageUrl));
        setHeroIndex(0);
      }
      setHasMore(pagination.hasNext);
      setTotalItems(pagination.totalItems);
    } catch (err) {
      console.error('Failed to fetch wallpapers:', err);
    } finally {
      setIsLoading(false);
      setIsInitial(false);
      isLoadingRef.current = false;
    }
  }, []);

  // Initial load + filter changes
  useEffect(() => {
    setPage(1);
    setWallpapers([]);
    setIsInitial(true);
    fetchWallpapers(1, filters, true);
  }, [filters, fetchWallpapers]);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isLoadingRef.current) {
          setPage((p) => {
            const next = p + 1;
            fetchWallpapers(next, filters);
            return next;
          });
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, filters, fetchWallpapers]);

  const handleFilterChange = (key) => (value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const activeHero = heroImages[heroIndex];

  return (
    <div className="min-h-screen">
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="px-4 md:px-8 pt-6 pb-0">
        <div
          className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-2xl text-center transition-all duration-1000"
          style={{
            backgroundImage: activeHero
              ? `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.65)), url(${activeHero})`
              : FALLBACK_HERO,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Hero dots */}
          <div className="absolute bottom-5 flex gap-2">
            {heroImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setHeroIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === heroIndex ? 'bg-white w-6' : 'bg-white/40'}`}
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6 px-4 max-w-2xl animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-1.5 text-white/90 text-sm font-medium">
              <span className="material-symbols-outlined text-base text-primary">auto_awesome</span>
              {totalItems ? `${totalItems.toLocaleString()} wallpapers ready to browse` : 'Your wallpaper library'}
            </div>
            <h1 className="text-white text-5xl md:text-6xl font-display font-black leading-tight tracking-tight">
              Your Wallpaper Vault
            </h1>
            <p className="text-white/80 text-lg font-light max-w-md">
              Browse the images imported from your local collection at their original quality.
            </p>
            <SearchBar placeholder="Search by title, tag, or category..." />
          </div>
        </div>
      </section>

      {/* ── Gallery ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {/* Filters */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-100">
                {filters.category ? `${filters.category} Wallpapers` : 'All Wallpapers'}
              </h2>
              {!isInitial && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {totalItems.toLocaleString()} wallpapers
                </p>
              )}
            </div>
          </div>

          <CategoryFilter
            categories={categories}
            activeCategory={filters.category}
            activeResolution={filters.resolution}
            isPremium={filters.isPremium}
            onCategoryChange={handleFilterChange('category')}
            onResolutionChange={handleFilterChange('resolution')}
            onPremiumChange={handleFilterChange('isPremium')}
          />
        </div>

        {/* Grid */}
        <WallpaperGrid
          wallpapers={wallpapers}
          isLoading={isLoading}
          skeletonCount={isInitial ? 20 : 8}
        />

        {/* Empty state */}
        {!isLoading && !isInitial && wallpapers.length === 0 && (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4 block">image_search</span>
            <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400 mb-2">No wallpapers found</h3>
            <p className="text-slate-400 dark:text-slate-500">Try changing your filters.</p>
          </div>
        )}

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} className="h-8 mt-6" />

        {/* End of results */}
        {!hasMore && !isLoading && wallpapers.length > 0 && (
          <p className="text-center text-slate-400 dark:text-slate-500 text-sm py-8">
            You've seen all {totalItems.toLocaleString()} wallpapers ✨
          </p>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
