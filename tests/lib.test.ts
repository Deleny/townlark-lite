import { queryString } from '@/lib/api';
import { contrast, inkOn, readable, vivid } from '@/lib/color';
import { distanceKm, formatDistance } from '@/lib/geo';
import { formatRanges, openStatus, townTime } from '@/lib/hours';
import { languages, translator, type Language } from '@/lib/i18n';
import { directionsUrl, open } from '@/lib/links';
import { en } from '@/lib/strings/en';
import { fold } from '@/lib/text';
import { makeTheme } from '@/lib/theme';
import type { Day, Hours } from '@/lib/types';

const minute = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

describe('opening hours', () => {
  // The same week and the same cases as server/tests/test_helpers.py.
  const hours: Hours = {
    mon: [['09:00', '12:00'], ['13:00', '17:00']],
    tue: [['18:00', '02:00']],
    thu: [['00:00', '24:00']],
    sun: [['22:00', '01:00']],
  };
  test.each<[Day, string, boolean]>([
    ['mon', '08:59', false], ['mon', '09:00', true], ['mon', '11:59', true], ['mon', '12:00', false], ['mon', '13:00', true],
    ['tue', '17:59', false], ['tue', '23:30', true], ['wed', '01:59', true], ['wed', '02:00', false],
    ['thu', '00:00', true], ['thu', '23:59', true], ['fri', '00:00', false],
    ['sun', '23:00', true], ['mon', '00:30', true], ['mon', '01:00', false],
  ])('%s %s', (day, time, expected) => {
    expect(openStatus(hours, { day, minute: minute(time) }).open).toBe(expected);
  });

  test('says when that changes', () => {
    expect(openStatus(hours, { day: 'mon', minute: minute('10:00') })).toEqual({ open: true, until: '12:00' });
    expect(openStatus(hours, { day: 'mon', minute: minute('12:30') })).toEqual({ open: false, next: { day: 'mon', time: '13:00', today: true } });
    expect(openStatus(hours, { day: 'fri', minute: 0 })).toEqual({ open: false, next: { day: 'sun', time: '22:00', today: false } });
    expect(openStatus(hours, { day: 'thu', minute: 600 })).toEqual({ open: true, until: null });
    expect(openStatus({ mon: [['09:00', '10:00']] }, { day: 'mon', minute: 700 })).toEqual({ open: false, next: { day: 'mon', time: '09:00', today: false } });
    expect(openStatus({}, { day: 'mon', minute: 0 })).toEqual({ open: false, next: null });
  });

  test('uses the clock of the town, not the phone', () => {
    const now = new Date('2026-01-05T23:30:00Z'); // Monday in London
    expect(townTime('Europe/London', now)).toEqual({ day: 'mon', minute: 1410 });
    expect(townTime('Europe/Istanbul', now)).toEqual({ day: 'tue', minute: 150 });
    expect(townTime('America/New_York', now)).toEqual({ day: 'mon', minute: 1110 });
    expect(townTime('Europe/London', new Date('2026-01-05T00:05:00Z'))).toEqual({ day: 'mon', minute: 5 });
    expect(townTime('Not/AZone', now).minute).toBeGreaterThanOrEqual(0);
  });

  test('formats a day', () => {
    expect(formatRanges(hours.mon, 'Closed', 'All day')).toBe('09:00–12:00, 13:00–17:00');
    expect(formatRanges(hours.thu, 'Closed', 'All day')).toBe('All day');
    expect(formatRanges(undefined, 'Closed', 'All day')).toBe('Closed');
  });
});

test('distances', () => {
  expect(distanceKm({ lat: 51.5074, lng: -0.1278 }, { lat: 48.8566, lng: 2.3522 })).toBeCloseTo(343.6, 0);
  expect(formatDistance(0, 'km')).toBe('10 m');
  expect(formatDistance(0.432, 'km')).toBe('430 m');
  expect(formatDistance(3.456, 'km')).toBe('3.5 km');
  expect(formatDistance(42.4, 'km')).toBe('42 km');
  expect(formatDistance(1.609344, 'mi')).toBe('1.0 mi');
  expect(formatDistance(0.05, 'mi')).toBe('160 ft');
});

test('search text is folded like on the server', () => {
  expect(fold('  Café  ŞİŞLİ Straße ')).toBe('cafe sisli strasse');
  expect(fold('Iğdır ILICA')).toBe('igdir ilica');
});

test('query strings', () => {
  expect(queryString({})).toBe('');
  expect(queryString({ q: ' tea & cake ', category: 'cafes', openNow: true, page: 2 })).toBe('?q=tea%20%26%20cake&category=cafes&openNow=1&page=2');
  expect(queryString({ sort: 'distance' })).toBe('');
  expect(queryString({ sort: 'distance', near: { lat: 38.69791, lng: -9.42 } })).toBe('?lat=38.6979&lng=-9.4200&sort=distance');
});

describe('colors stay readable', () => {
  test.each(['#0F6B66', '#FFD400', '#000000', '#FFFFFF', '#E11D48', '#8B5CF6', '#808080', 'nonsense'])('%s', (accent) => {
    for (const dark of [false, true]) {
      const theme = makeTheme(accent, dark);
      expect(contrast(theme.accentText, theme.accentSoft)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.accentText, theme.page)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.accentText, theme.card)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.onAccent, theme.accent)).toBeGreaterThanOrEqual(4.5);
      for (const name of ['ink', 'soft', 'bad', 'good'] as const) {
        expect(contrast(theme[name], theme.page)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(theme[name], theme.card)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  test('helpers', () => {
    for (const color of ['#0F6B66', '#B3123C', '#1D4ED8', '#F5C518', '#333333', '#7A3E9D']) {
      expect(contrast(vivid(color, '#383D3B'), '#383D3B')).toBeGreaterThanOrEqual(4.5);
      expect(contrast(vivid(color, '#E9E9E9'), '#E9E9E9')).toBeGreaterThanOrEqual(4.5);
    }
    expect(inkOn('#FFFFFF')).toBe('#000000');
    expect(readable('#000000', '#FFFFFF')).toBe('#000000');
  });
});

describe('translations', () => {
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  test.each(Object.keys(languages) as Language[])('%s is complete', (code) => {
    const { strings } = languages[code];
    expect(Object.keys(strings).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(strings[key].trim()).not.toBe('');
      if (!key.endsWith('.one')) expect(holes(strings[key])).toEqual(holes(en[key]));
    }
  });
  test('counts', () => {
    const t = translator('en');
    expect(t.count('explore.results', 1)).toBe('1 place');
    expect(t.count('explore.results', 0)).toBe('0 places');
    expect(translator('tr').count('rating.summary', 3, { rating: '4.5' })).toBe('3 yorumda 4.5');
  });
});

test('links', async () => {
  expect(directionsUrl({ lat: 1, lng: 2 }, 'A & B', 'ios')).toBe('https://maps.apple.com/?daddr=1,2&q=A%20%26%20B');
  expect(directionsUrl({ lat: 1, lng: 2 }, 'A', 'android')).toContain('destination=1,2');
  expect(await open('javascript:alert(1)')).toBe(false);
});
