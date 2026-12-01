export const deviceTimezone = (): string | undefined => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export const deviceKindNow = (): 'MOBILE' | 'TABLET' | 'DESKTOP' => {
  if (window.innerWidth < 640) return 'MOBILE';
  return window.innerWidth < 1024 ? 'TABLET' : 'DESKTOP';
};
