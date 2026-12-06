const looksLikeId = (segment: string) => /\d/.test(segment) || segment.length > 24;

export const screenName = (pathname: string): string => {
  const parts = pathname.split('/').filter(Boolean).map((segment) => (looksLikeId(segment) ? ':id' : segment.toLowerCase()));
  const name = parts.length === 0 ? 'home' : parts.join('/');
  return name.slice(0, 64);
};
