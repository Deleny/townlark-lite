import { Linking, Platform, Share } from 'react-native';

import type { Coords } from './types';

/** Opens only the kinds of links the app expects, and never throws. */
export async function open(url: string): Promise<boolean> {
  if (!/^(https?:|tel:|mailto:|geo:)/i.test(url)) return false;
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export const call = (phone: string) => open(`tel:${phone.replace(/[^+\d]/g, '')}`);
export const email = (address: string) => open(`mailto:${address}`);

export function directionsUrl(to: Coords, name: string, os: string = Platform.OS): string {
  const point = `${to.lat},${to.lng}`;
  if (os === 'ios') return `https://maps.apple.com/?daddr=${point}&q=${encodeURIComponent(name)}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${point}`;
}

export async function sharePlace(name: string, url: string): Promise<void> {
  try {
    await Share.share(Platform.OS === 'ios' && url ? { message: name, url } : { message: url ? `${name}\n${url}` : name });
  } catch {
    // The person closed the share sheet, or the browser has none.
  }
}
