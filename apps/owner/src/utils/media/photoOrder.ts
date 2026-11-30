import type { PhotoItem } from './photoQueue';

const indexOf = (items: PhotoItem[], key: string) => items.findIndex((item) => item.key === key);

export const moveBy = (items: PhotoItem[], key: string, delta: number): PhotoItem[] => {
  const index = indexOf(items, key);
  if (index < 0) return items;
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  if (!item) return items;
  next.splice(target, 0, item);
  return next;
};

export const moveTo = (items: PhotoItem[], key: string, targetKey: string): PhotoItem[] => {
  const from = indexOf(items, key);
  const to = indexOf(items, targetKey);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (!item) return items;
  next.splice(to, 0, item);
  return next;
};

export const orderIds = (items: PhotoItem[]): string[] => items.map((item) => item.id).filter((id): id is string => Boolean(id));

export const storedOrder = (items: PhotoItem[]): string[] => items.filter((item) => item.source === 'stored' && item.id).map((item) => item.id as string);
