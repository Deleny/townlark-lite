/** Demo mode: answers the same questions as the server from places that ship inside the app. */
import data from '@/demo/places.json';

import { distanceKm } from './geo';
import { openStatus, townTime } from './hours';
import { fold } from './text';
import type { Category, PlaceDetail, PlacePage, PlaceQuery, TownConfig } from './types';

const config = data.config as TownConfig;
const places = data.listings as unknown as PlaceDetail[];

export const demo = {
  config: async (): Promise<TownConfig> => config,

  categories: async (): Promise<Category[]> =>
    (data.categories as Category[]).map((category) => ({
      ...category,
      count: places.filter((place) => place.category.slug === category.slug).length,
    })),

  places: async (query: PlaceQuery): Promise<PlacePage> => {
    const words = fold(query.q ?? '').split(' ').filter(Boolean);
    const now = townTime(config.timezone);
    const found = places
      .filter((place) => {
        const text = fold([place.name, place.summary, place.tags.join(' '), place.address, place.category.name].join(' '));
        return (
          words.every((word) => text.includes(word)) &&
          (!query.category || place.category.slug === query.category) &&
          (!query.featured || place.featured) &&
          (!query.openNow || openStatus(place.hours, now).open)
        );
      })
      .map((place) => ({
        ...place,
        distanceKm:
          query.near && place.lat != null && place.lng != null
            ? distanceKm(query.near, { lat: place.lat, lng: place.lng })
            : null,
      }));

    const byRating = (a: PlaceDetail, b: PlaceDetail) =>
      b.rating - a.rating || b.reviewCount - a.reviewCount || a.name.localeCompare(b.name);
    found.sort((a, b) => {
      if (query.sort === 'name') return a.name.localeCompare(b.name);
      if (query.sort === 'distance') return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      if (query.sort === 'rating') return byRating(a, b);
      return Number(b.featured) - Number(a.featured) || byRating(a, b);
    });

    const { page = 1, perPage = 20 } = query;
    return {
      items: found.slice((page - 1) * perPage, page * perPage),
      page,
      perPage,
      total: found.length,
      hasMore: page * perPage < found.length,
    };
  },

  place: async (slug: string): Promise<PlaceDetail | null> => places.find((place) => place.slug === slug) ?? null,
};
