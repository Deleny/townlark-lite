/**
 * Opening hours. The same rules as server/townlark/hours.py:
 * a missing day is closed, and a range that ends at or before its start runs past midnight.
 */
import type { Day, Hours } from './types';

export const DAYS: Day[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export type TownTime = { day: Day; minute: number };

const WEEKDAY: Record<string, Day> = { Mon: 'mon', Tue: 'tue', Wed: 'wed', Thu: 'thu', Fri: 'fri', Sat: 'sat', Sun: 'sun' };

/** The day and minute it is in the town right now, wherever the phone is. */
export function townTime(timezone: string, now: Date = new Date()): TownTime {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    const day = WEEKDAY[get('weekday')];
    if (day) return { day, minute: (Number(get('hour')) % 24) * 60 + Number(get('minute')) };
  } catch {
    // An unknown time zone falls through to the phone's own clock.
  }
  return { day: DAYS[(now.getDay() + 6) % 7]!, minute: now.getHours() * 60 + now.getMinutes() };
}

const minutes = (time: string) => {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return hour * 60 + minute;
};

const shift = (day: Day, by: number): Day => DAYS[(DAYS.indexOf(day) + by + 7) % 7]!;

export type OpenStatus =
  | { open: true; until: string | null }
  | { open: false; next: { day: Day; time: string; today: boolean } | null };

/** Whether a place is open, plus when that changes next. `until` is null when it never closes today. */
export function openStatus(hours: Hours, at: TownTime): OpenStatus {
  for (const [start, end] of hours[shift(at.day, -1)] ?? []) {
    if (minutes(end) <= minutes(start) && at.minute < minutes(end)) return { open: true, until: end };
  }
  for (const [start, end] of hours[at.day] ?? []) {
    const opens = minutes(start);
    const closes = minutes(end);
    if (at.minute >= opens && (closes <= opens || at.minute < closes)) {
      return { open: true, until: end === '24:00' && start === '00:00' ? null : end === '24:00' ? '00:00' : end };
    }
  }
  for (let ahead = 0; ahead <= 7; ahead++) {
    const day = shift(at.day, ahead);
    const next = (hours[day] ?? []).find(([start]) => ahead > 0 || minutes(start) > at.minute);
    if (next) return { open: false, next: { day, time: next[0], today: ahead === 0 } };
  }
  return { open: false, next: null };
}

export function formatRanges(ranges: [string, string][] | undefined, closed: string, allDay: string): string {
  if (!ranges?.length) return closed;
  if (ranges.length === 1 && ranges[0]![0] === '00:00' && ranges[0]![1] === '24:00') return allDay;
  return ranges.map(([start, end]) => `${start}–${end}`).join(', ');
}
