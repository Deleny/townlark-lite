import type { Coords } from './types';

export function distanceKm(a: Coords, b: Coords): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number, unit: 'km' | 'mi'): string {
  if (unit === 'mi') {
    const miles = km * 0.621371;
    return miles < 0.1 ? `${Math.max(10, Math.round((miles * 5280) / 10) * 10)} ft` : `${miles.toFixed(miles < 10 ? 1 : 0)} mi`;
  }
  return km < 1 ? `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`;
}
