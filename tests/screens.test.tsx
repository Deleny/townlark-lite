/** Opens the real app, with its real router and the sample places. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }));
jest.mock('@/lib/glass', () => ({ hasGlass: false }));
jest.mock('@/lib/location', () => ({ whereAmI: async () => ({ lat: 38.701, lng: -9.4227 }) }));

beforeEach(() => AsyncStorage.clear());
const start = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

test('home shows the town and its places', async () => {
  await start('/');
  expect(await screen.findByText('Larkhaven')).toBeTruthy();
  expect(screen.getAllByRole('link').length).toBeGreaterThan(4);
});

test('search and near me', async () => {
  await start('/explore');
  await screen.findByText('24 places');
  await fireEvent.changeText(screen.getByLabelText('Search places'), 'laundry');
  expect(await screen.findByText('1 place')).toBeTruthy();
  expect(await screen.findByText('Bright Side Laundry')).toBeTruthy();
  await fireEvent.press(screen.getByText('Near me'));
  expect(await screen.findByText(/\d (m|km)/)).toBeTruthy();
});

test('a place can be opened and saved', async () => {
  await start('/place/second-cup');
  expect(await screen.findByText('9 Church Square')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Save'));
  expect(await screen.findByLabelText('Remove from saved')).toBeTruthy();
});

test('the language can be changed', async () => {
  await start('/more');
  await fireEvent.press(await screen.findByText('Español'));
  await waitFor(() => expect(screen.getByText('Apariencia')).toBeTruthy());
});
