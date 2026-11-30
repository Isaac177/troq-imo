export const IMAGE_TYPES = ['image/jpeg', 'image/png'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTOS = 12;
export const UPLOAD_CONCURRENCY = 3;

export type PhotoStatus = 'waiting' | 'uploading' | 'done' | 'failed' | 'invalid';
export type PhotoSource = 'stored' | 'local';

export type PhotoItem = {
  key: string;
  id: string | null;
  source: PhotoSource;
  url: string | null;
  fileName: string;
  sizeBytes: number;
  altEn: string;
  altFr: string;
  isCover: boolean;
  status: PhotoStatus;
  error: string | null;
};

export type FileCheck = {
  invalidType: string;
  invalidSize: string;
};

export const validateFile = (file: { type: string; size: number }, messages: FileCheck): string | null => {
  if (!IMAGE_TYPES.includes(file.type)) return messages.invalidType;
  if (file.size > MAX_IMAGE_BYTES) return messages.invalidSize;
  return null;
};

export const canUploadMore = (count: number, max: number) => count < max;

export const slotsLeft = (count: number, max: number) => Math.max(0, max - count);

export const nextWaiting = (items: PhotoItem[], concurrency: number): PhotoItem[] => {
  const uploading = items.filter((item) => item.status === 'uploading').length;
  const room = Math.max(0, concurrency - uploading);
  return items.filter((item) => item.status === 'waiting').slice(0, room);
};

export const summary = (items: PhotoItem[]) => {
  const done = items.filter((item) => item.status === 'done').length;
  const failed = items.filter((item) => item.status === 'failed' || item.status === 'invalid').length;
  const uploading = items.filter((item) => item.status === 'uploading').length;
  const waiting = items.filter((item) => item.status === 'waiting').length;
  return { total: items.length, done, failed, uploading, waiting };
};

export const retryable = (item: PhotoItem) => item.status === 'failed' && item.error !== null;

export const applyCover = (items: PhotoItem[], key: string): PhotoItem[] =>
  items.map((item) => ({ ...item, isCover: item.key === key }));

export const firstCover = (items: PhotoItem[]): PhotoItem[] => {
  if (items.length === 0) return items;
  if (items.some((item) => item.isCover)) return items;
  return items.map((item, index) => ({ ...item, isCover: index === 0 }));
};

export const patchItem = (items: PhotoItem[], key: string, patch: Partial<PhotoItem>): PhotoItem[] =>
  items.map((item) => (item.key === key ? { ...item, ...patch } : item));

export const removeItem = (items: PhotoItem[], key: string): PhotoItem[] => firstCover(items.filter((item) => item.key !== key));

export const removeSelected = (items: PhotoItem[], selected: string[]): PhotoItem[] =>
  firstCover(items.filter((item) => !selected.includes(item.key)));

export const coverKey = (items: PhotoItem[]): string | null => items.find((item) => item.isCover)?.key ?? null;

export const validSelection = (item: PhotoItem) => item.status !== 'invalid';
