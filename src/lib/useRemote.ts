import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from './api';
import { loadCached, saveCached } from './storage';

export type Remote<T> = {
  data: T | null;
  /** Nothing to show yet. */
  loading: boolean;
  refreshing: boolean;
  /** Showing a saved copy because the server could not be reached. */
  offline: boolean;
  error: ApiError | null;
  reload: () => void;
};

/**
 * Loads something and keeps a copy on the phone. The saved copy shows at once, then the fresh one
 * replaces it. `key` must change whenever the answer would. A null key loads nothing.
 */
export function useRemote<T>(key: string | null, fetcher: () => Promise<T>): Remote<T> {
  const [state, setState] = useState<{ key: string | null; data: T | null; offline: boolean; error: ApiError | null; busy: boolean }>(
    { key: null, data: null, offline: false, error: null, busy: true },
  );
  const latest = useRef(fetcher);
  useEffect(() => {
    latest.current = fetcher;
  });
  const run = useRef(0);

  const start = useCallback(async () => {
    if (key === null) return;
    const mine = ++run.current;
    const current = () => run.current === mine;
    setState((old) => ({ ...old, key, busy: true, error: null, data: old.key === key ? old.data : null, offline: old.key === key && old.offline }));

    let fresh = false;
    void loadCached<T>(key).then((saved) => {
      if (saved !== null && current() && !fresh) setState((old) => (old.data === null ? { ...old, data: saved } : old));
    });
    try {
      const data = await latest.current();
      fresh = true;
      if (current()) setState({ key, data, offline: false, error: null, busy: false });
      void saveCached(key, data);
    } catch (reason) {
      const error = reason instanceof ApiError ? reason : new ApiError(0, String(reason));
      // Gone for good: do not keep showing an old copy.
      const saved = error.status === 404 ? null : await loadCached<T>(key);
      fresh = true;
      if (current()) setState({ key, data: saved, offline: saved !== null, error: saved === null ? error : null, busy: false });
    }
  }, [key]);

  useEffect(() => {
    void start();
    return () => {
      run.current++;
    };
  }, [start]);

  const ready = state.key === key;
  const data = ready ? state.data : null;
  return {
    data,
    loading: data === null && (!ready || state.busy) && key !== null,
    refreshing: data !== null && state.busy,
    offline: ready && state.offline,
    error: ready ? state.error : null,
    reload: () => void start(),
  };
}
