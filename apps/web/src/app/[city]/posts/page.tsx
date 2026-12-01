import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import DiscoveryPagination from '@/components/pagination/DiscoveryPagination';
import PostGrid from '@/components/posts/PostGrid';
import PostFilters from '@/components/posts/PostFilters';
import { getPublicProduct, listOffers, listPublicAmenities } from '@/services/guest/offers.server';
import { servedCities } from '@/services/guest/discovery.server';
import { currentLanguage } from '@/services/guest/context.server';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { toPostCards } from '@/utils/posts/cards';

type Props = {
  params: Promise<{ city: string }>;
  searchParams: Promise<{ offerKind?: string; propertyType?: string; q?: string; bedroomsMin?: string; furnished?: string; parkingMin?: string; minPrice?: string; maxPrice?: string; amenities?: string; page?: string }>;
};

const PAGE_SIZE = 12;

const languageOf = currentLanguage;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: segment } = await params;
  const city = cityFromSegment(segment);
  const language = await languageOf();
  const t = createServerI18n(language).getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  return { title: t('title'), description: t('subtitle'), alternates: { canonical: `/${city ? segmentFromCity(city) : 'goma'}/posts` } };
}

export default async function PostsPage({ params, searchParams }: Props) {
  const { city: segment } = await params;
  const city = cityFromSegment(segment);
  if (!city) notFound();
  const query = await searchParams;
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  const language = await languageOf();
  const t = createServerI18n(language).getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  const filters = { offerKind: query.offerKind ?? '', propertyType: query.propertyType ?? '', q: query.q ?? '', bedroomsMin: query.bedroomsMin ?? '', furnished: query.furnished ?? '', parkingMin: query.parkingMin ?? '', minPrice: query.minPrice ?? '', maxPrice: query.maxPrice ?? '', amenities: query.amenities ?? '' };
  const [cities, product, result, amenities] = await Promise.all([servedCities(), getPublicProduct(city), listOffers(city, { ...filters, page, pageSize: PAGE_SIZE }), listPublicAmenities(city, language)]);
  const cards = toPostCards(result?.items ?? [], city, language, t);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-3 py-4 md:px-6 md:py-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-[22px] font-semibold md:text-[28px]">{t('title')}</h1>
        <p className="text-body text-muted-foreground">{t('subtitle')}</p>
        <PostFilters city={city} cities={cities} product={product} amenities={amenities} initial={filters} />
      </section>
      {cards.length === 0 ? (
        <p className="py-10 text-center text-body text-muted-foreground">{t('empty')}</p>
      ) : (
        <PostGrid cards={cards} city={city} noPhoto={t('noPhoto')} />
      )}
      {result && result.total > PAGE_SIZE ? <DiscoveryPagination city={city} search={filters.q} page={page} pageSize={PAGE_SIZE} total={result.total} basePath={`/${segmentFromCity(city)}/posts`} params={Object.fromEntries(Object.entries({ offerKind: filters.offerKind, propertyType: filters.propertyType, bedroomsMin: filters.bedroomsMin, furnished: filters.furnished, parkingMin: filters.parkingMin, minPrice: filters.minPrice, maxPrice: filters.maxPrice, amenities: filters.amenities }).filter(([, value]) => value))} /> : null}
    </main>
  );
}
