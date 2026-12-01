import type { DeviceKind, TrafficSource } from '@/types/posts/engagement';
import { readDeviceId } from '@/utils/device/deviceStore';

const VISITOR_KEY = 'mungini-visitor';
const SESSION_KEY = 'mungini-session';
const SEEN_KEY = 'mungini-seen';
const LISTING_KEY = 'mungini-listing';
const LISTING_WINDOW_MS = 600000;
const SOCIAL_HOSTS = ['facebook.', 'instagram.', 'twitter.', 'x.com', 't.co', 'tiktok.', 'linkedin.', 'youtube.', 'whatsapp.', 'wa.me', 't.me', 'telegram.'];

const randomToken = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

const stored = (storage: Storage, key: string) => {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const created = randomToken();
    storage.setItem(key, created);
    return created;
  } catch {
    return randomToken();
  }
};

export const trackingAllowed = () => typeof window !== 'undefined' && navigator.doNotTrack !== '1';

export const visitorId = () => readDeviceId() ?? stored(window.localStorage, VISITOR_KEY);

export const sessionId = () => stored(window.sessionStorage, SESSION_KEY);

export const deviceKind = (): DeviceKind => {
  if (window.innerWidth < 640) return 'MOBILE';
  return window.innerWidth < 1024 ? 'TABLET' : 'DESKTOP';
};

export const markListing = () => {
  try {
    window.sessionStorage.setItem(LISTING_KEY, String(Date.now()));
  } catch {
    return;
  }
};

const cameFromListing = () => {
  try {
    const stamp = Number(window.sessionStorage.getItem(LISTING_KEY) ?? 0);
    window.sessionStorage.removeItem(LISTING_KEY);
    return stamp > 0 && Date.now() - stamp < LISTING_WINDOW_MS;
  } catch {
    return false;
  }
};

export const trafficSource = (): TrafficSource => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('ref') === 'share' || params.get('utm_medium') === 'share') return 'SHARE';
  if (!document.referrer) return cameFromListing() ? 'SEARCH' : 'DIRECT';
  let host = '';
  try {
    host = new URL(document.referrer).host;
  } catch {
    return 'DIRECT';
  }
  if (host === window.location.host) return 'SEARCH';
  return SOCIAL_HOSTS.some((social) => host.includes(social)) ? 'SOCIAL' : 'EXTERNAL';
};

const seenList = (): string[] => {
  try {
    return JSON.parse(window.sessionStorage.getItem(SEEN_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
};

export const markSeen = (offerId: string): boolean => {
  const seen = seenList();
  if (seen.includes(offerId)) return false;
  try {
    window.sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen, offerId].slice(-200)));
  } catch {
    return true;
  }
  return true;
};
