import type { Metadata } from 'next';
import { absoluteUrl, defaultShareImage, ogLocale, SITE_NAME } from '@/utils/seo/site';

type ShareImage = { url: string; width: number; height: number; alt: string; type?: string };

type Input = {
  title: string;
  description: string;
  path: string;
  language: string;
  image?: ShareImage;
  type?: 'website' | 'article';
  index?: boolean;
  absoluteTitle?: boolean;
  publishedTime?: string | null;
  expirationTime?: string | null;
  other?: Record<string, string>;
};

export const buildMetadata = ({ title, description, path, language, image, type = 'website', index = true, absoluteTitle = false, publishedTime, expirationTime, other }: Input): Metadata => {
  const picture = image ?? defaultShareImage();
  const url = absoluteUrl(path);
  const shareTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
    openGraph:
      type === 'article'
        ? {
            type,
            siteName: SITE_NAME,
            locale: ogLocale(language),
            title: shareTitle,
            description,
            url,
            images: [picture],
            ...(publishedTime ? { publishedTime } : {}),
            ...(expirationTime ? { expirationTime } : {}),
          }
        : { type, siteName: SITE_NAME, locale: ogLocale(language), title: shareTitle, description, url, images: [picture] },
    ...(other ? { other } : {}),
    twitter: { card: 'summary_large_image', title: shareTitle, description, images: [picture.url] },
  };
};
