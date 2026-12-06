import type { Metadata } from 'next';
import { currentCity, currentLanguage } from '@/services/guest/context.server';
import { categoryMeta } from '@/services/guest/listing.server';
import { seoCopy } from '@/services/seo/seoCopy.server';
import type { RawParams } from '@/utils/filters/params';
import { buildMetadata } from '@/utils/seo/buildMetadata';
import { isFiltered, pagedPath } from '@/utils/seo/listingQuery';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';

export const homeMetadata = async (): Promise<Metadata> => {
  const [language, city] = await Promise.all([currentLanguage(), currentCity()]);
  const t = seoCopy(language);
  const name = t(`cities.${city}`);
  return buildMetadata({ title: t('home.title', { city: name }), description: t('home.description', { city: name }), path: '/', language, absoluteTitle: true });
};

export const postsMetadata = async (segment: string, raw: RawParams): Promise<Metadata> => {
  const [language, city] = [await currentLanguage(), cityFromSegment(segment)];
  const t = seoCopy(language);
  const name = t(`cities.${city ?? 'GOMA'}`);
  const base = `/${city ? segmentFromCity(city) : 'goma'}/posts`;
  return buildMetadata({
    title: t('posts.title', { city: name }),
    description: t('posts.description', { city: name }),
    path: isFiltered(raw) ? base : pagedPath(base, raw),
    language,
    index: !isFiltered(raw),
  });
};

export const categoryMetadata = async (segment: string, slug: string, raw: RawParams): Promise<Metadata> => {
  const [language, meta] = [await currentLanguage(), await categoryMeta(segment, slug)];
  const city = cityFromSegment(segment);
  if (!meta || !city) return {};
  const t = seoCopy(language);
  const values = { name: meta.name, city: t(`cities.${city}`) };
  return buildMetadata({
    title: t('category.title', values),
    description: t('category.description', values),
    path: isFiltered(raw) ? meta.path : pagedPath(meta.path, raw),
    language,
    index: !isFiltered(raw),
  });
};
