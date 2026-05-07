import { useState, useEffect, useCallback, useRef } from 'react';
import mockApi from '@/lib/mockApi';

/**
 * Generic async data hook.
 * @param {Function} fetcher - async function that returns data
 * @param {Array} deps - dependency array to re-trigger fetch
 * @param {Object} options - { immediate: bool }
 */
export function useAsync(fetcher, deps = [], options = {}) {
  const { immediate = true } = options;
  const [state, setState] = useState({ data: null, isLoading: immediate, error: null });
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(async (...args) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const data = await fetcher(...args);
      if (mountedRef.current) setState({ data, isLoading: false, error: null });
      return data;
    } catch (err) {
      if (mountedRef.current)
        setState({ data: null, isLoading: false, error: err.message || 'Failed to load data.' });
      throw err;
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) execute();
  }, [execute, immediate]); // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => execute(), [execute]);

  return { ...state, refetch, execute };
}

// ─── Specific hooks ───────────────────────────────────────────────────────────

export function useMyContent(params) {
  return useAsync(() => mockApi.getMyContent(params), [JSON.stringify(params)]);
}

export function useAllContent(params) {
  return useAsync(() => mockApi.getAllContent(params), [JSON.stringify(params)]);
}

export function usePendingContent(params) {
  return useAsync(() => mockApi.getPendingContent(params), [JSON.stringify(params)]);
}

export function useDashboardStats(role) {
  return useAsync(
    () => role === 'principal' ? mockApi.getPrincipalStats() : mockApi.getDashboardStats(),
    [role]
  );
}

export function useLiveContent(teacherId, pollInterval = 0) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null });
  const mountedRef = useRef(true);

  const fetch = useCallback(async () => {
    try {
      const data = await mockApi.getLiveContent(teacherId);
      if (mountedRef.current) setState({ data, isLoading: false, error: null });
    } catch (err) {
      if (mountedRef.current)
        setState({ data: null, isLoading: false, error: err.message || 'Failed to load live content.' });
    }
  }, [teacherId]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();

    let interval;
    if (pollInterval > 0) {
      interval = setInterval(fetch, pollInterval);
    }

    return () => {
      mountedRef.current = false;
      if (interval) clearInterval(interval);
    };
  }, [fetch, pollInterval]);

  return { ...state, refetch: fetch };
}
