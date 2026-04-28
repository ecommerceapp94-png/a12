import { useCallback, useEffect, useState } from 'react';

export interface InfiniteListOptions<T> {
  pageSize?: number;
  loadDelayMs?: number;
  fetcher: (page: number, pageSize: number) => Promise<T[]>;
}

export interface InfiniteListState<T> {
  items: T[];
  loading: boolean;
  refreshing: boolean;
  page: number;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useInfiniteList<T>(options: InfiniteListOptions<T>): InfiniteListState<T> {
  const { pageSize = 20, loadDelayMs = 350, fetcher } = options;
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadPage = useCallback(
    async (nextPage: number, replace: boolean) => {
      const fetched = await fetcher(nextPage, pageSize);
      await new Promise((resolve) => setTimeout(resolve, loadDelayMs));
      setItems((prev) => (replace ? fetched : [...prev, ...fetched]));
      setHasMore(fetched.length >= pageSize);
      setPage(nextPage);
    },
    [fetcher, pageSize, loadDelayMs],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadPage(0, true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (loading || refreshing || !hasMore) return;
    setLoading(true);
    loadPage(page + 1, false).finally(() => setLoading(false));
  }, [hasMore, loading, loadPage, page, refreshing]);

  const refresh = useCallback(() => {
    if (refreshing) return;
    setRefreshing(true);
    loadPage(0, true).finally(() => setRefreshing(false));
  }, [loadPage, refreshing]);

  return { items, loading, refreshing, page, hasMore, loadMore, refresh };
}
