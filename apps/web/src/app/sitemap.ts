import type { MetadataRoute } from 'next';
import { siteUrl } from '@/env';
import { listListings } from '@/services/guest/listings.server';
import { segmentFromCity } from '@/utils/posts/city';
import { postSlug } from '@/utils/posts/slug';

const CITIES = ['GOMA', 'KIN'];
const PAGE_SIZE = 100;
const MAX_PAGES = 50;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (const city of CITIES) {
    entries.push({ url: `${siteUrl}/${segmentFromCity(city)}/posts` });
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const result = await listListings(city, {}, page, PAGE_SIZE, 'en');
      if (!result || result.items.length === 0) break;
      for (const post of result.items) {
        entries.push({ url: `${siteUrl}/${segmentFromCity(city)}/posts/${postSlug(post.title, post.id)}`, lastModified: post.publishedAt ?? undefined });
      }
      if (page * PAGE_SIZE >= result.total) break;
    }
  }
  return entries;
}
