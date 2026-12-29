import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'townlark:';
const CACHE = `${PREFIX}cache:`;
const MAX_CACHED = 60;

/** Reading or writing the phone's storage can fail. The app must keep working when it does. */
export async function load<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. Nothing useful to do.
  }
}

type Cached<T> = { at: number; data: T };

export const loadCached = async <T>(key: string): Promise<T | null> => (await load<Cached<T>>(`cache:${key}`))?.data ?? null;

export async function saveCached(key: string, data: unknown): Promise<void> {
  await save(`cache:${key}`, { at: Date.now(), data });
  await trimCache();
}

/** Keeps the newest answers and drops the rest, so the cache cannot grow forever. */
async function trimCache(): Promise<void> {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(CACHE));
    if (keys.length <= MAX_CACHED) return;
    const rows = await AsyncStorage.multiGet(keys);
    const byAge = rows
      .map(([key, raw]) => ({ key, at: (JSON.parse(raw ?? '{}') as Partial<Cached<unknown>>).at ?? 0 }))
      .sort((a, b) => b.at - a.at);
    await AsyncStorage.multiRemove(byAge.slice(MAX_CACHED / 2).map((row) => row.key));
  } catch {
    // Try again after the next answer.
  }
}
