/** Liquid Glass: the setting, Apple's own tab bar on iOS 26, and the sums behind the web's lens. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import * as lens from '@/lib/lens';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }));
const mockDevice = { hasGlass: true };
jest.mock('@/lib/glass', () => mockDevice);

const stored = async () => JSON.parse((await AsyncStorage.getItem('townlark:preferences')) ?? '{}');
const systemBar = () =>
  JSON.stringify(screen.toJSON(), (key, value: unknown) => (key === 'props' ? undefined : value)).includes('RNSTabsHostIOS');

beforeEach(async () => {
  mockDevice.hasGlass = true;
  await AsyncStorage.clear();
});

test('the switch swaps the tab bar, stays on the screen and is remembered', async () => {
  await renderRouter('./src/app', { initialUrl: '/more' });
  const toggle = await screen.findByLabelText('Liquid Glass');
  expect(toggle.props.value).toBe(true);
  expect(systemBar()).toBe(true);

  await fireEvent(toggle, 'valueChange', false);
  await waitFor(() => expect(systemBar()).toBe(false));
  expect(screen).toHavePathname('/more');
  await waitFor(async () => expect((await stored()).glass).toBe(false));

  await screen.unmount();
  await renderRouter('./src/app', { initialUrl: '/more' });
  await fireEvent(await screen.findByLabelText('Liquid Glass'), 'valueChange', true);
  await waitFor(() => expect(systemBar()).toBe(true));
  expect(screen).toHavePathname('/more');
});

test('a device without glass gets the plain bar and no switch', async () => {
  mockDevice.hasGlass = false;
  await renderRouter('./src/app', { initialUrl: '/more' });
  expect(await screen.findByText('Appearance')).toBeTruthy();
  expect(screen.queryByLabelText('Liquid Glass')).toBeNull();
  expect(systemBar()).toBe(false);
});

test('the bar keeps its width while its page is hidden behind another screen', () => {
  expect([390, 1280, 0].map(lens.barWidth)).toEqual([350, 420, null]);
});

test('the lens follows the finger and stays on the bar', () => {
  expect(lens.centerOf(0, 348, 4)).toBe(46.5);
  expect([-50, 10, 95, 200, 340, 900].map((x) => lens.indexAt(x, 348, 4))).toEqual([0, 0, 1, 2, 3, 3]);
  expect(lens.clampX(-50, 348, 4)).toBe(46.5);
  expect(lens.clampX(900, 348, 4)).toBe(301.5);
  expect(lens.clampX(120, 348, 4)).toBe(120);
});

test('at rest the marker fits its tab, and when held it stands out of the bar', () => {
  expect(lens.lensSize(0, 0, 348, 4)).toEqual({ width: 85, height: 54 });
  expect(lens.lensSize(1, 0, 348, 4).height).toBeGreaterThan(lens.BAR_HEIGHT);
  const fast = lens.lensSize(1, 3000, 348, 4);
  expect(fast.width).toBeGreaterThan(lens.lifted(348, 4).width);
  expect(fast.height).toBeLessThan(lens.lifted(348, 4).height);
});

test('the spring lands on its target', () => {
  let state = { at: 0, speed: 0 };
  for (let i = 0; i < 60; i += 1) state = lens.spring(state, 100, 1 / 60, 420, 0.86);
  expect(state.at).toBeCloseTo(100, 1);
  expect(Math.abs(state.speed)).toBeLessThan(1);
});

test('the lens is flat in the middle and bends inwards at the rim', () => {
  const size = { width: 100, height: 60 };
  const map = lens.lensMap(size, size, 15);
  const at = (x: number, y: number) => [...map.slice((y * 100 + x) * 4, (y * 100 + x) * 4 + 2)];
  expect(at(50, 30)).toEqual([128, 128]);
  expect(at(99, 30)[0]).toBeLessThan(20);
  expect(at(0, 30)[0]).toBeGreaterThan(196);
  expect(at(50, 0)[1]).toBeGreaterThan(196);
  expect(at(50, 59)[1]).toBeLessThan(60);
});
