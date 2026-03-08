import { useState, useEffect, useCallback, useRef } from 'react';
import { wallpaperAPI } from '../services/api';

/**
 * Hook for fetching wallpapers with infinite scroll support
 */
export const useWallpapers = (initialParams = {}) => {
  const [wallpapers, setWallpapers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, hasMore: true, total: 0 });
  const paramsRef = useRef(initialParams);

  const fetchWallpapers = useCallback(async (params = {}, reset = false) => {
    setLoading(true);
    setError(null);
    try {
      const page = reset ? 1 : pagination.page;
      const res = await wallpaperAPI.getAll({ page, limit: 20, ...params });
      const { data, pagination: pg } = res.data;

      setWallpapers((prev) => reset ? data : [...prev, ...data]);
      setPagination({ page: pg.page + 1, hasMore: pg.hasMore, total: pg.total });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load wallpapers');
    } finally {
      setLoading(false);
    }
  }, [pagination.page]);

  const loadMore = useCallback(() => {
    if (!loading && pagination.hasMore) {
      fetchWallpapers(paramsRef.current);
    }
  }, [loading, pagination.hasMore, fetchWallpapers]);

  const reset = useCallback((params = {}) => {
    paramsRef.current = params;
    setPagination({ page: 1, hasMore: true, total: 0 });
    fetchWallpapers(params, true);
  }, [fetchWallpapers]);

  return { wallpapers, loading, error, pagination, loadMore, reset, fetchWallpapers };
};

/**
 * Hook for searching wallpapers
 */
export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, hasMore: false, total: 0 });
  const abortRef = useRef(null);

  const search = useCallback(async (params, reset = false) => {
    // Cancel previous request
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const page = reset ? 1 : pagination.page;
      const res = await wallpaperAPI.search({ page, limit: 20, ...params });
      const { data, pagination: pg } = res.data;

      setResults((prev) => reset ? data : [...prev, ...data]);
      setPagination({ page: pg.page + 1, hasMore: pg.hasMore, total: pg.total });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.response?.data?.message || 'Search failed');
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.page]);

  return { results, loading, error, pagination, search };
};
