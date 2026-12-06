import { appReleasesJson, appStoreUrl, playStoreUrl } from '@/env';

export type AppPlatform = 'android' | 'ios';

export type AppRelease = { latest: string; minimum: string; storeUrl: string; notes: { en: string; fr: string } };

type RawRelease = Partial<{ latest: string; minimum: string; storeUrl: string; notes: Partial<{ en: string; fr: string }> }>;

const VERSION = /^\d+(\.\d+){0,3}$/;

const clean = (value: unknown): string => (typeof value === 'string' && VERSION.test(value.trim()) ? value.trim() : '');

const parse = (): Partial<Record<AppPlatform, RawRelease>> => {
  try {
    const value = JSON.parse(appReleasesJson) as unknown;
    return value && typeof value === 'object' ? (value as Partial<Record<AppPlatform, RawRelease>>) : {};
  } catch {
    return {};
  }
};

export const releaseFor = (platform: AppPlatform): AppRelease | null => {
  const raw = parse()[platform];
  const latest = clean(raw?.latest);
  if (!latest) return null;
  const fallback = platform === 'android' ? playStoreUrl : appStoreUrl;
  return {
    latest,
    minimum: clean(raw?.minimum) || '0',
    storeUrl: typeof raw?.storeUrl === 'string' && raw.storeUrl.startsWith('https://') ? raw.storeUrl : fallback,
    notes: { en: raw?.notes?.en ?? '', fr: raw?.notes?.fr ?? '' },
  };
};

