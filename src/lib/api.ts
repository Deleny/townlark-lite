/** Answers from the places in src/demo/places.json. Swap these functions to use your own source. */
import { demo } from './demo';
import type { PlaceDetail, PlaceQuery } from './types';

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Names a search, so its answer can be kept on the phone. */
export function queryString(query: PlaceQuery): string {
  const params: [string, string][] = [];
  if (query.q?.trim()) params.push(['q', query.q.trim()]);
  if (query.category) params.push(['category', query.category]);
  if (query.openNow) params.push(['openNow', '1']);
  if (query.featured) params.push(['featured', '1']);
  if (query.near) params.push(['lat', query.near.lat.toFixed(4)], ['lng', query.near.lng.toFixed(4)]);
  if (query.sort && (query.sort !== 'distance' || query.near)) params.push(['sort', query.sort]);
  if (query.page && query.page > 1) params.push(['page', String(query.page)]);
  if (query.perPage) params.push(['perPage', String(query.perPage)]);
  return params.length ? '?' + params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&') : '';
}

export const api = {
  config: demo.config,
  categories: demo.categories,
  places: (query: PlaceQuery) => demo.places(query),
  place: async (slug: string): Promise<PlaceDetail> => {
    const place = await demo.place(slug);
    if (!place) throw new ApiError(404, 'Not found');
    return place;
  },
};
