import { createServerI18n } from '@mungini/i18n/server';
import type { CategoryItem, CityOption } from '@/types/layout/header';
import type { FooterData } from '@/types/social/social';
import { categoryHref, rootCategories } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';

export const buildFooter = (language: 'en' | 'fr', city: string, categories: CategoryItem[], cities: CityOption[]): FooterData => {
  const i18n = createServerI18n(language);
  const shell = i18n.getFixedT(language, 'guestShell') as unknown as (key: string) => string;
  const guest = i18n.getFixedT(language, 'guest') as unknown as (key: string) => string;
  const posts = i18n.getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  const segment = segmentFromCity(city);

  return {
    year: new Date().getFullYear(),
    appName: i18n.t('appName'),
    labels: {
      tagline: shell('footerTagline'),
      explore: shell('footerExplore'),
      categories: shell('footerCategories'),
      cities: shell('footerCities'),
      follow: shell('footerFollow'),
      rights: shell('footerRights'),
    },
    explore: [
      { href: `/${segment}/posts`, label: posts('navPosts') },
      { href: '/favorites', label: shell('favorites') },
      { href: '/account', label: guest('account') },
      { href: '/terms', label: shell('footerTerms') },
      { href: '/privacy', label: shell('footerPrivacy') },
    ],
    categories: rootCategories(categories).map((item) => ({ href: categoryHref(segment, item), label: item.name })),
    cities: cities.map((item) => ({ href: `/${segmentFromCity(item.code)}/posts`, label: item.name })),
  };
};
