import { describe, expect, test } from 'bun:test';
import {
  MAX_IMAGE_BYTES,
  applyCover,
  firstCover,
  nextWaiting,
  removeItem,
  slotsLeft,
  summary,
  validateFile,
  type PhotoItem,
} from './photoQueue';

const labels = { invalidType: 'type', invalidSize: 'size' };

const item = (overrides: Partial<PhotoItem>): PhotoItem => ({
  key: 'k',
  id: null,
  source: 'local',
  url: null,
  fileName: 'photo.jpg',
  sizeBytes: 100,
  altEn: '',
  altFr: '',
  isCover: false,
  status: 'waiting',
  error: null,
  ...overrides,
});

describe('validateFile', () => {
  test('accepts jpeg and png under the limit', () => {
    expect(validateFile({ type: 'image/jpeg', size: 100 }, labels)).toBeNull();
    expect(validateFile({ type: 'image/png', size: MAX_IMAGE_BYTES }, labels)).toBeNull();
  });

  test('refuses another type', () => {
    expect(validateFile({ type: 'image/gif', size: 100 }, labels)).toBe('type');
  });

  test('refuses a file above the limit', () => {
    expect(validateFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 }, labels)).toBe('size');
  });
});

describe('queue', () => {
  test('a small batch never exceeds the concurrency limit', () => {
    const items = [item({ key: 'a' }), item({ key: 'b' }), item({ key: 'c' }), item({ key: 'd' })];
    expect(nextWaiting(items, 3).map((entry) => entry.key)).toEqual(['a', 'b', 'c']);
    expect(nextWaiting([item({ key: 'a', status: 'uploading' }), item({ key: 'b' })], 3).map((entry) => entry.key)).toEqual(['b']);
  });

  test('summary counts each state', () => {
    const counts = summary([item({ key: 'a', status: 'done' }), item({ key: 'b', status: 'failed', error: 'x' }), item({ key: 'c', status: 'waiting' })]);
    expect(counts).toEqual({ total: 3, done: 1, failed: 1, uploading: 0, waiting: 1 });
  });

  test('slots left never goes below zero', () => {
    expect(slotsLeft(2, 5)).toBe(3);
    expect(slotsLeft(7, 5)).toBe(0);
  });
});

describe('cover rules', () => {
  test('only one photo can be the cover', () => {
    const items = applyCover([item({ key: 'a', isCover: true }), item({ key: 'b' })], 'b');
    expect(items.filter((entry) => entry.isCover).map((entry) => entry.key)).toEqual(['b']);
  });

  test('removing the cover promotes the next photo', () => {
    const items = firstCover(removeItem([item({ key: 'a', isCover: true }), item({ key: 'b' })], 'a'));
    expect(items[0].key).toBe('b');
    expect(items[0].isCover).toBe(true);
  });
});
