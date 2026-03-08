import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook for infinite scroll pagination.
 * Observes a sentinel element at the bottom of the list
 * and fires onLoadMore when it becomes visible.
 */
const useInfiniteScroll = ({ onLoadMore, hasMore, isLoading, threshold = 0.1 }) => {
  const sentinelRef = useRef(null);

  const observe = useCallback(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onLoadMore, hasMore, isLoading, threshold]);

  useEffect(() => {
    const cleanup = observe();
    return cleanup;
  }, [observe]);

  return sentinelRef;
};

export default useInfiniteScroll;
