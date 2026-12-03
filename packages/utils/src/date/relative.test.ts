import { describe, expect, test } from 'bun:test';
import { calendarDaysAgo, formatChatDay, formatChatStamp, timeAgo } from './relative';

const now = new Date('2026-12-03T10:00:00Z');
const zone = 'Africa/Lubumbashi';
const labels = { today: 'Today', yesterday: 'Yesterday' };

describe('timeAgo', () => {
  test('buckets by unit', () => {
    expect(timeAgo('2026-12-03T09:59:30Z', now.getTime())).toEqual({ unit: 'now', count: 0 });
    expect(timeAgo('2026-12-03T09:15:00Z', now.getTime())).toEqual({ unit: 'minute', count: 45 });
    expect(timeAgo('2026-12-03T08:00:00Z', now.getTime())).toEqual({ unit: 'hour', count: 2 });
    expect(timeAgo('2026-12-01T10:00:00Z', now.getTime())).toEqual({ unit: 'day', count: 2 });
    expect(timeAgo('2026-09-01T10:00:00Z', now.getTime())).toEqual({ unit: 'month', count: 3 });
    expect(timeAgo('2024-12-03T10:00:00Z', now.getTime())).toEqual({ unit: 'year', count: 2 });
  });

  test('rejects empty and invalid values', () => {
    expect(timeAgo(null)).toBeNull();
    expect(timeAgo('nope')).toBeNull();
  });
});

describe('chat days', () => {
  test('counts calendar days in the zone', () => {
    expect(calendarDaysAgo('2026-12-03T00:30:00Z', zone, now)).toBe(0);
    expect(calendarDaysAgo('2026-12-02T20:00:00Z', zone, now)).toBe(1);
  });

  test('labels today, yesterday and older days', () => {
    expect(formatChatDay('2026-12-03T07:00:00Z', zone, labels, now)).toBe('Today');
    expect(formatChatDay('2026-12-02T07:00:00Z', zone, labels, now)).toBe('Yesterday');
    expect(formatChatDay('2026-11-20T07:00:00Z', zone, labels, now)).toBe('20/11/2026');
  });

  test('stamps today as a time and older days as a label', () => {
    expect(formatChatStamp('2026-12-03T07:05:00Z', zone, labels, now)).toBe('09:05');
    expect(formatChatStamp('2026-12-02T07:05:00Z', zone, labels, now)).toBe('Yesterday');
  });
});
