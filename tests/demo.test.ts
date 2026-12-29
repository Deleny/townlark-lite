import { api } from '@/lib/api';

test('the app answers from the sample places', async () => {
  expect((await api.config()).townName).toBe('Larkhaven');
  expect((await api.categories()).every((category) => category.count === 3)).toBe(true);

  const all = await api.places({ perPage: 50 });
  expect(all.total).toBe(24);
  expect(all.items.slice(0, 4).every((place) => place.featured)).toBe(true);
  const pages = await Promise.all([1, 2].map((page) => api.places({ page, perPage: 20 })));
  expect(new Set(pages.flatMap((page) => page.items.map((place) => place.slug))).size).toBe(24);
  expect(pages.map((page) => page.hasMore)).toEqual([true, false]);

  expect((await api.places({ q: 'COFFEE cake' })).items.map((place) => place.name)).toEqual(['Second Cup']);
  expect((await api.places({ category: 'health' })).total).toBe(3);
  const near = await api.places({ sort: 'distance', near: { lat: 38.701, lng: -9.4227 } });
  expect(near.items[0]!.name).toBe('Nori & Lime');

  expect((await api.place('second-cup')).reviews).toHaveLength(2);
  await expect(api.place('nope')).rejects.toMatchObject({ status: 404 });
});
