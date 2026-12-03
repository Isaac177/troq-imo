import { formatDay, zonedWallClock } from './formatDay';

export type AgoUnit = 'now' | 'minute' | 'hour' | 'day' | 'month' | 'year';

export type Ago = { unit: AgoUnit; count: number };

export type DayLabels = { today: string; yesterday: string };

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;

export const timeAgo = (value: string | Date | null | undefined, now: number = Date.now()): Ago | null => {
  if (!value) return null;
  const time = (value instanceof Date ? value : new Date(value)).getTime();
  if (Number.isNaN(time)) return null;
  const seconds = Math.max(0, Math.floor((now - time) / 1000));
  if (seconds < MINUTE) return { unit: 'now', count: 0 };
  if (seconds < HOUR) return { unit: 'minute', count: Math.floor(seconds / MINUTE) };
  if (seconds < DAY) return { unit: 'hour', count: Math.floor(seconds / HOUR) };
  const days = Math.floor(seconds / DAY);
  if (days < 30) return { unit: 'day', count: days };
  if (days < 365) return { unit: 'month', count: Math.floor(days / 30) };
  return { unit: 'year', count: Math.floor(days / 365) };
};

const dayNumber = (isoDay: string): number => {
  const [year, month, day] = isoDay.split('-').map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) / (DAY * 1000);
};

export const calendarDaysAgo = (value: string | Date | null | undefined, timeZone: string, now: Date = new Date()): number | null => {
  if (!value) return null;
  const then = zonedWallClock(value, timeZone);
  const current = zonedWallClock(now, timeZone);
  if (!then || !current) return null;
  return dayNumber(current.date) - dayNumber(then.date);
};

export const formatTime = (value: string | Date | null | undefined, timeZone: string): string => (value ? (zonedWallClock(value, timeZone)?.time ?? '') : '');

export const formatChatDay = (value: string | Date | null | undefined, timeZone: string, labels: DayLabels, now: Date = new Date()): string => {
  const days = calendarDaysAgo(value, timeZone, now);
  if (days === 0) return labels.today;
  if (days === 1) return labels.yesterday;
  return formatDay(value, timeZone);
};

export const formatChatStamp = (value: string | Date | null | undefined, timeZone: string, labels: DayLabels, now: Date = new Date()): string =>
  calendarDaysAgo(value, timeZone, now) === 0 ? formatTime(value, timeZone) : formatChatDay(value, timeZone, labels, now);
