import { siteUrl } from '@/env';

export const SITE_NAME = 'Mungini';
export const SHARE_IMAGE_WIDTH = 1200;
export const SHARE_IMAGE_HEIGHT = 630;

export const absoluteUrl = (path: string): string => (/^https?:\/\//.test(path) ? path : `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`);

export const ogLocale = (language: string): string => (language === 'en' ? 'en_US' : 'fr_FR');

export const defaultShareImage = () => ({
  url: absoluteUrl('/og-default.png'),
  width: SHARE_IMAGE_WIDTH,
  height: SHARE_IMAGE_HEIGHT,
  type: 'image/png',
  alt: SITE_NAME,
});

export const shareImage = (path: string, alt: string) => ({
  url: absoluteUrl(path),
  width: SHARE_IMAGE_WIDTH,
  height: SHARE_IMAGE_HEIGHT,
  type: 'image/jpeg',
  alt,
});
