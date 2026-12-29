import { useCallback, useEffect, useRef, useState } from 'react';

import { api, queryString } from './api';
import type { Place, PlaceQuery } from './types';
import { useRemote } from './useRemote';

/** A searchable list that loads more as the person scrolls. */
export function usePlaces(query: PlaceQuery) {
  const key = `places:${queryString(query)}`;
  const first = useRemote(key, () => api.places(query));
  const [more, setMore] = useState<{ key: string; items: Place[]; page: number; hasMore: boolean }>({ key: '', items: [], page: 1, hasMore: false });
  const busy = useRef(false);
  const current = useRef(key);
  useEffect(() => {
    current.current = key;
  });

  // Fresh first pages start the list over.
  useEffect(() => {
    if (first.data) setMore({ key, items: [], page: 1, hasMore: first.data.hasMore });
  }, [key, first.data]);

  const loadMore = useCallback(async () => {
    if (busy.current || more.key !== key || !more.hasMore) return;
    busy.current = true;
    try {
      const next = await api.places({ ...query, page: more.page + 1 });
      if (current.current === key) {
        setMore((old) => (old.key === key ? { key, items: [...old.items, ...next.items], page: next.page, hasMore: next.hasMore } : old));
      }
    } catch {
      // Scrolling again tries once more.
    } finally {
      busy.current = false;
    }
  }, [key, more, query]);

  const seen = new Set<string>();
  const items = [...(first.data?.items ?? []), ...(more.key === key ? more.items : [])].filter(
    (place) => !seen.has(place.slug) && seen.add(place.slug),
  );
  return { ...first, items, total: first.data?.total ?? 0, loadMore };
}
