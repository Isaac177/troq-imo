import type { MetadataRoute } from 'next';
import { siteUrl } from '@/env';
import { getCategoryTree, listListings } from '@/services/guest/listings.server';
import { buildCategories, categoryHref } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';
import { postSlug } from '@/utils/posts/slug';

const CITIES = ['GOMA', 'KIN'];
const PAGE_SIZE = 100;
const MAX_PAGES = 100;

type Entry = MetadataRoute.Sitemap[number];

const staticEntries = (): Entry[] => [
  { url: siteUrl, changeFrequency: 'daily', priority: 1 },
  { url: `${siteUrl}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  { url: `${siteUrl}/terms`, changeFrequency: 'yearly', priority: 0.2 },
];

const cityEntries = async (city: string): Promise<Entry[]> => {
  const segment = segmentFromCity(city);
  const entries: Entry[] = [{ url: `${siteUrl}/${segment}/posts`, changeFrequency: 'hourly', priority: 0.9 }];
  const categories = buildCategories(await getCategoryTree(city, 'en'));
  categories.forEach((category) => entries.push({ url: `${siteUrl}${categoryHref(segment, category)}`, changeFrequency: 'daily', priority: category.level === 1 ? 0.8 : 0.6 }));
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await listListings(city, {}, page, PAGE_SIZE, 'en');
    if (!result || result.items.length === 0) break;
    result.items.forEach((post) =>
      entries.push({
        url: `${siteUrl}/${segment}/posts/${postSlug(post.title, post.id)}`,
        lastModified: post.publishedAt ?? undefined,
        changeFrequency: 'weekly',
        priority: 0.7,
      }),
    );
    if (page * PAGE_SIZE >= result.total) break;
  }
  return entries;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const perCity = await Promise.all(CITIES.map(cityEntries));
  return [...staticEntries(), ...perCity.flat()];
}
