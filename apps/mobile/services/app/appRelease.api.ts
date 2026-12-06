import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { siteUrl } from '@/env';

export type AppReleaseInfo = {
  latest: string;
  minimum: string;
  storeUrl: string;
  notes: { en: string; fr: string };
};

const TIMEOUT_MS = 8000;

const fallbackStoreUrl = (): string => {
  const pkg = Constants.expoConfig?.android?.package;
  return Platform.OS === 'android' && pkg ? `https://play.google.com/store/apps/details?id=${pkg}` : '';
};

let pending: Promise<AppReleaseInfo | null> | null = null;

const load = async (): Promise<AppReleaseInfo | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    const response = await fetch(`${siteUrl}/api/app-release?platform=${platform}`, { signal: controller.signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { release: AppReleaseInfo | null };
    if (!body.release) return null;
    return { ...body.release, storeUrl: body.release.storeUrl || fallbackStoreUrl() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

export const fetchAppRelease = (): Promise<AppReleaseInfo | null> => {
  if (!pending) {
    pending = load().then((release) => {
      if (!release) pending = null;
      return release;
    });
  }
  return pending;
};
