import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import DiscoveryPagination from '@/components/pagination/DiscoveryPagination';
import PostCard from '@/components/posts/PostCard';
import PostFilters from '@/components/posts/PostFilters';
import { getPublicProduct, listOffers, listPublicAmenities } from '@/services/guest/offers.server';
import { servedCities } from '@/services/guest/discovery.server';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { postCardFacts, postPrice, postTitle, slugTitle } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

type Props = {
  params: Promise<{ city: string }>;
  searchParams: Promise<{ offerKind?: string; propertyType?: string; q?: string; bedroomsMin?: string; furnished?: string; parkingMin?: string; minPrice?: string; maxPrice?: string; amenities?: string; page?: string }>;
};

const PAGE_SIZE = 12;

const languageOf = async () => ((await cookies()).get('mungini-language')?.value === 'fr' ? 'fr' : 'en');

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
  const items = result?.items ?? [];
  const kindName = (code: string) => {
    const kind = product?.offerKinds.find((item) => item.code === code);
    return kind ? (language === 'fr' ? kind.nameFr || kind.nameEn : kind.nameEn || kind.nameFr) : code;
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-3 py-6 md:px-6 md:py-10">
      <section className="flex flex-col gap-3">
        <h1 className="text-[22px] font-semibold md:text-[28px]">{t('title')}</h1>
        <p className="text-body text-muted-foreground">{t('subtitle')}</p>
        <PostFilters city={city} cities={cities} product={product} amenities={amenities} initial={filters} />
      </section>
      {items.length === 0 ? (
        <p className="rounded-card border border-border bg-card px-4 py-10 text-center text-body text-muted-foreground">{t('empty')}</p>
      ) : (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((post) => (
            <PostCard
              key={post.id}
              offerId={post.id}
              city={city}
              href={`/${segmentFromCity(city)}/posts/${postSlug(slugTitle(post), post.id)}`}
              title={postTitle(post, language)}
              price={postPrice(post, language, t('perMonth'), t('priceOnRequest'))}
              place={[language === 'fr' ? post.propertyNameFr || post.propertyNameEn : post.propertyNameEn || post.propertyNameFr, post.neighborhood].filter(Boolean).join(' - ')}
              kind={kindName(post.offerKind)}
              facts={postCardFacts(post, language, t)}
              coverUrl={post.coverPhotoUrl}
              noPhoto={t('noPhoto')}
            />
          ))}
        </section>
      )}
      {result && result.total > PAGE_SIZE ? <DiscoveryPagination city={city} search={filters.q} page={page} pageSize={PAGE_SIZE} total={result.total} basePath={`/${segmentFromCity(city)}/posts`} params={Object.fromEntries(Object.entries({ offerKind: filters.offerKind, propertyType: filters.propertyType, bedroomsMin: filters.bedroomsMin, furnished: filters.furnished, parkingMin: filters.parkingMin, minPrice: filters.minPrice, maxPrice: filters.maxPrice, amenities: filters.amenities }).filter(([, value]) => value))} /> : null}
    </main>
  );
}
