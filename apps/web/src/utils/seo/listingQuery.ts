import type { RawParams } from '@/utils/filters/params';

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? (value[0] ?? '') : (value ?? ''));

export const pageNumber = (raw: RawParams): number => Math.max(1, Math.floor(Number(first(raw.page))) || 1);

export const isFiltered = (raw: RawParams): boolean =>
  Object.entries(raw).some(([key, value]) => key !== 'page' && first(value) !== '');

export const pagedPath = (path: string, raw: RawParams): string => {
  const page = pageNumber(raw);
  return page > 1 ? `${path}?page=${page}` : path;
};
