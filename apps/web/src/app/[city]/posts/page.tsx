import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import ListingView from '@/components/listing/ListingView';
import { currentLanguage } from '@/services/guest/context.server';
import { loadListing } from '@/services/guest/listing.server';
import type { RawParams } from '@/utils/filters/params';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';

type Props = {
  params: Promise<{ city: string }>;
  searchParams: Promise<RawParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: segment } = await params;
  const city = cityFromSegment(segment);
  const language = await currentLanguage();
  const t = createServerI18n(language).getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  return { title: t('title'), description: t('subtitle'), alternates: { canonical: `/${city ? segmentFromCity(city) : 'goma'}/posts` } };
}

export default async function PostsPage({ params, searchParams }: Props) {
  const { city: segment } = await params;
  const view = await loadListing({ segment, raw: await searchParams });
  if (!view) notFound();
  return <ListingView view={view} />;
}
