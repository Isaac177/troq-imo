import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { androidPackage, playStoreUrl } from '@/env';
import { APP_LINK_EXACT_PATHS, APP_LINK_PATH_PREFIXES } from '@/utils/links/appLinkPaths';

const DISMISS_KEY = 'mungini-app-banner';
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

const supported = (path: string): boolean =>
  (APP_LINK_EXACT_PATHS as readonly string[]).includes(path) ||
  APP_LINK_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

const dismissed = (): boolean => {
  try {
    return Date.now() - Number(window.localStorage.getItem(DISMISS_KEY) ?? 0) < DISMISS_MS;
  } catch {
    return false;
  }
};

const standalone = (): boolean => window.matchMedia('(display-mode: standalone)').matches;

const intentLink = (): string => {
  const { host, pathname, search } = window.location;
  const fallback = encodeURIComponent(playStoreUrl);
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=${androidPackage};S.browser_fallback_url=${fallback};end`;
};

export const useAppOpenBanner = () => {
  const { i18n } = useTranslation('guestSeo');
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [href, setHref] = useState('');

  useEffect(() => {
    const android = /Android/i.test(window.navigator.userAgent);
    const show = android && supported(pathname) && !standalone() && !dismissed();
    setVisible(show);
    if (show) setHref(intentLink());
  }, [pathname]);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      return;
    }
    setVisible(false);
  }, []);

  const copy = i18n.getFixedT(i18n.language, 'guestSeo') as unknown as (key: string) => string;

  return {
    visible,
    href,
    dismiss,
    labels: { title: copy('banner.title'), description: copy('banner.description'), open: copy('banner.open'), dismiss: copy('banner.dismiss') },
  };
};
