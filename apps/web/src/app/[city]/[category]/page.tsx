import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ListingView from '@/components/listing/ListingView';
import { categoryMeta, loadListing } from '@/services/guest/listing.server';
import type { RawParams } from '@/utils/filters/params';

type Props = {
  params: Promise<{ city: string; category: string }>;
  searchParams: Promise<RawParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, category } = await params;
  const meta = await categoryMeta(city, category);
  return meta ? { title: meta.name, alternates: { canonical: meta.path } } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { city, category } = await params;
  const view = await loadListing({ segment: city, raw: await searchParams, slug: category });
  if (!view) notFound();
  return <ListingView view={view} />;
}
