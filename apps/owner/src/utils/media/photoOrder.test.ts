import { describe, expect, test } from 'bun:test';
import { moveBy, moveTo, storedOrder } from './photoOrder';
import type { PhotoItem } from './photoQueue';

const item = (key: string, source: PhotoItem['source'] = 'local'): PhotoItem => ({
  key,
  id: source === 'stored' ? `id-${key}` : null,
  source,
  url: null,
  fileName: key,
  sizeBytes: 1,
  altEn: '',
  altFr: '',
  isCover: false,
  status: source === 'stored' ? 'done' : 'waiting',
  error: null,
});

test('moveBy swaps a photo with its neighbour', () => {
  expect(moveBy([item('a'), item('b'), item('c')], 'b', -1).map((entry) => entry.key)).toEqual(['b', 'a', 'c']);
  expect(moveBy([item('a'), item('b'), item('c')], 'b', 1).map((entry) => entry.key)).toEqual(['a', 'c', 'b']);
  expect(moveBy([item('a'), item('b')], 'a', -1).map((entry) => entry.key)).toEqual(['a', 'b']);
});

test('moveTo drops a dragged photo at the target position', () => {
  expect(moveTo([item('a'), item('b'), item('c')], 'a', 'c').map((entry) => entry.key)).toEqual(['b', 'c', 'a']);
  expect(moveTo([item('a'), item('b'), item('c')], 'c', 'a').map((entry) => entry.key)).toEqual(['c', 'a', 'b']);
});

test('stored order keeps only stored ids', () => {
  expect(storedOrder([item('a', 'stored'), item('b'), item('c', 'stored')])).toEqual(['id-a', 'id-c']);
});
