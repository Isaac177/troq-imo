import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ListingView from '@/components/listing/ListingView';
import { loadListing } from '@/services/guest/listing.server';
import { categoryMetadata } from '@/services/seo/listingMetadata.server';
import type { RawParams } from '@/utils/filters/params';

type Props = {
  params: Promise<{ city: string; category: string }>;
  searchParams: Promise<RawParams>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { city, category } = await params;
  return categoryMetadata(city, category, await searchParams);
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { city, category } = await params;
  const view = await loadListing({ segment: city, raw: await searchParams, slug: category });
  if (!view) notFound();
  return <ListingView view={view} />;
}
