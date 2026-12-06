import { iosStoreId, playStoreUrl, appStoreUrl, socialUrls } from '@/env';
import { absoluteUrl, SITE_NAME } from '@/utils/seo/site';

type Crumb = { label: string; href?: string };

export const organizationData = (description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/icon-512.png'),
  description,
  sameAs: Object.values(socialUrls).filter(Boolean),
});

export const websiteData = (citySegment: string) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: absoluteUrl('/'),
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${absoluteUrl(`/${citySegment}/posts`)}?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
});

export const mobileAppData = () => ({
  '@context': 'https://schema.org',
  '@type': 'MobileApplication',
  name: SITE_NAME,
  applicationCategory: 'ShoppingApplication',
  operatingSystem: iosStoreId ? 'ANDROID, IOS' : 'ANDROID',
  downloadUrl: iosStoreId ? [playStoreUrl, appStoreUrl] : playStoreUrl,
  installUrl: playStoreUrl,
});

export const breadcrumbData = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
  })),
});

type ProductInput = {
  name: string;
  description: string;
  path: string;
  images: string[];
  price: number | null;
  currency: 'CDF' | 'USD';
  sellerName: string;
  published: string | null;
  expires: string | null;
  city: string;
  category: string;
};

export const productData = (input: ProductInput) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: input.name,
  description: input.description,
  category: input.category,
  url: absoluteUrl(input.path),
  ...(input.images.length ? { image: input.images } : {}),
  offers: {
    '@type': 'Offer',
    url: absoluteUrl(input.path),
    priceCurrency: input.currency,
    ...(input.price !== null ? { price: input.price } : {}),
    availability: 'https://schema.org/InStock',
    ...(input.expires ? { priceValidUntil: input.expires.slice(0, 10) } : {}),
    areaServed: input.city,
    seller: { '@type': 'Organization', name: input.sellerName },
  },
});

export const sellerData = (name: string, path: string, logoUrl: string | null) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name,
  url: absoluteUrl(path),
  ...(logoUrl ? { logo: logoUrl } : {}),
});

export const itemListData = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, url: absoluteUrl(item.path), name: item.name })),
});

export const serializeJsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
