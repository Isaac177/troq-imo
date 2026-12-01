const AUTH_PAGES = /^\/(login|register)(\/|\?|#|$)/;

export const safeReturnTo = (value: string | null | undefined, fallback = '/'): string => {
  if (!value) return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  if (AUTH_PAGES.test(value)) return fallback;
  return value;
};

export const currentLocation = (): string => {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}`;
};

export const withReturnTo = (path: string, returnTo: string): string => {
  const target = safeReturnTo(returnTo);
  return target === '/' ? path : `${path}?returnTo=${encodeURIComponent(target)}`;
};
