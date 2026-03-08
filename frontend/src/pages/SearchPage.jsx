import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { wallpaperAPI } from '../services/api';
import WallpaperGrid from '../components/WallpaperGrid';
import CategoryFilter from '../components/CategoryFilter';
import useDebounce from '../hooks/useDebounce';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState(initialQ);
  const [filters, setFilters] = useState({ category: null, resolution: null, isPremium: false });
  const [wallpapers, setWallpapers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(false);

  const debouncedQuery = useDebounce(query, 450);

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

  const doSearch = useCallback(async (q, pg, filt, append = false) => {
    if (!q.trim()) { setWallpapers([]); setPagination(null); return; }
    setIsLoading(true);

    try {
      const params = { q: q.trim(), page: pg, limit: 20 };
      if (filt.category) params.category = filt.category;
      if (filt.resolution) params.resolution = filt.resolution;
      if (filt.isPremium) params.isPremium = true;

      const res = await wallpaperAPI.search(params);
      const { data, pagination: pag } = res.data;
      setWallpapers((prev) => append ? [...prev, ...data] : data);
      setPagination(pag);
      setSearched(true);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Trigger search on debounced query or filter changes
  useEffect(() => {
    if (!debouncedQuery.trim()) { setWallpapers([]); return; }
    setPage(1);
    setSearchParams(debouncedQuery ? { q: debouncedQuery } : {});
    doSearch(debouncedQuery, 1, filters, false);
  }, [debouncedQuery, filters]);

  const handleLoadMore = () => {
    if (!pagination?.hasNext || isLoading) return;
    const next = page + 1;
    setPage(next);
    doSearch(debouncedQuery, next, filters, true);
  };

  const handleFilterChange = (key) => (value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 min-h-screen">
      {/* Header */}
      <div className="mb-8 animate-slide-up">
        <h1 className="text-3xl font-display font-bold mb-6">Search Wallpapers</h1>

        {/* Search input */}
        <div className="flex h-14 w-full max-w-2xl items-stretch rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-lg border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-primary mb-6">
          <div className="flex items-center justify-center pl-4 text-slate-400">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, tags, photographer..."
            className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 px-3 text-base focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setWallpapers([]); }}
              className="px-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        {/* Filters */}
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

      {/* Results header */}
      {searched && !isLoading && (
        <div className="mb-6">
          {wallpapers.length > 0 ? (
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Found <span className="font-semibold text-slate-900 dark:text-slate-100">{pagination?.totalItems?.toLocaleString()}</span> results for{' '}
              <span className="font-semibold text-primary">"{debouncedQuery}"</span>
            </p>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              No results for <span className="font-semibold">"{debouncedQuery}"</span>. Try a different search term.
            </p>
          )}
        </div>
      )}

      {/* Empty state — no query */}
      {!query && !isLoading && (
        <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
            <span className="material-symbols-outlined text-5xl text-primary">search</span>
          </div>
          <h2 className="text-2xl font-display font-bold mb-3">Find Your Perfect Wallpaper</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm">
            Search by filename, category, tags, or photographer across your imported image library.
          </p>
          {/* Quick tags */}
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {categories.slice(0, 6).map((tag) => (
              <button
                key={tag}
                onClick={() => setQuery(tag)}
                className="px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-sm hover:bg-primary/10 hover:text-primary transition-all font-medium"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results grid */}
      <WallpaperGrid wallpapers={wallpapers} isLoading={isLoading} skeletonCount={query ? 8 : 0} />

      {/* Load more */}
      {pagination?.hasNext && !isLoading && (
        <div className="flex justify-center mt-10">
          <button onClick={handleLoadMore} className="btn-ghost flex items-center gap-2">
            <span>Load More Results</span>
            <span className="material-symbols-outlined">expand_more</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
