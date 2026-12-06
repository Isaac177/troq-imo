import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ListingView from '@/components/listing/ListingView';
import { loadListing } from '@/services/guest/listing.server';
import { postsMetadata } from '@/services/seo/listingMetadata.server';
import type { RawParams } from '@/utils/filters/params';

type Props = {
  params: Promise<{ city: string }>;
  searchParams: Promise<RawParams>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  return postsMetadata((await params).city, await searchParams);
}

export default async function PostsPage({ params, searchParams }: Props) {
  const { city: segment } = await params;
  const view = await loadListing({ segment, raw: await searchParams });
  if (!view) notFound();
  return <ListingView view={view} />;
}
