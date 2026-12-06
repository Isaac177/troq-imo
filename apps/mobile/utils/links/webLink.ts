import { siteUrl } from '@/env';
import { resolveShellTarget, type ShellTarget } from '@/utils/notifications/deepLink';

const SEPARATOR = '--';
const CITY_SEGMENTS = new Set(['goma', 'kin']);
const APP_ONLY_HEADS = new Set(['offers', 'favorites', 'messages', 'notifications', 'account']);

const idFromSlug = (slug: string): string => {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  const index = decoded.lastIndexOf(SEPARATOR);
  return index === -1 ? decoded : decoded.slice(index + SEPARATOR.length);
};

const codeFromSlug = (slug: string): string => {
  try {
    return decodeURIComponent(slug).split(SEPARATOR).join('/');
  } catch {
    return slug.split(SEPARATOR).join('/');
  }
};

const cityTarget = (segments: string[]): ShellTarget | null => {
  const [, section, slug] = segments;
  if (!section) return { kind: 'tab', tab: 'home' };
  if (section === 'posts') return slug ? { kind: 'post', id: idFromSlug(slug) } : { kind: 'search' };
  if (section === 'sellers') return slug ? { kind: 'seller', id: idFromSlug(slug) } : null;
  return { kind: 'category', id: codeFromSlug(section) };
};

const sameSite = (host: string): boolean => {
  try {
    return new URL(siteUrl).host === host;
  } catch {
    return false;
  }
};

const pathOf = (url: string): { path: string; query: string } | null => {
  const custom = /^mungini:\/\/(.*)$/.exec(url);
  if (custom) {
    const [path = '', query = ''] = (custom[1] ?? '').split('?');
    return { path: `/${path.replace(/^\/+/, '')}`, query };
  }
  const web = /^https:\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?/.exec(url);
  if (!web || !sameSite(web[1] ?? '')) return null;
  return { path: web[2] || '/', query: web[3] ?? '' };
};

export const resolveIncomingUrl = (url: string | null | undefined): ShellTarget | null => {
  if (!url) return null;
  const parts = pathOf(url);
  if (!parts) return null;
  const segments = parts.path.split('/').filter(Boolean);
  const [head] = segments;
  if (!head) return { kind: 'tab', tab: 'home' };
  if (CITY_SEGMENTS.has(head)) return cityTarget(segments);
  if (!APP_ONLY_HEADS.has(head)) return null;
  const link = parts.query ? `${parts.path}?${parts.query}` : parts.path;
  return resolveShellTarget(link, 'guest');
};
