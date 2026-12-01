import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import PostContact from '@/components/posts/PostContact';
import PostEngagement from '@/components/posts/PostEngagement';
import PostView from '@/components/posts/PostView';
import { getOffer, getPublicProduct } from '@/services/guest/offers.server';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { detailFacts, pick, postDescription, postPrice, postTitle, slugTitle } from '@/utils/posts/format';
import { postIdFromSlug, postSlug } from '@/utils/posts/slug';

type Props = { params: Promise<{ city: string; slug: string }> };

const languageOf = async () => ((await cookies()).get('mungini-language')?.value === 'fr' ? 'fr' : 'en');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: segment, slug } = await params;
  const city = cityFromSegment(segment);
  if (!city) return {};
  const language = await languageOf();
  const post = await getOffer(city, postIdFromSlug(slug));
  if (!post) return {};
  const title = postTitle(post, language);
  const canonical = `/${segmentFromCity(city)}/posts/${postSlug(slugTitle(post), post.id)}`;
  const image = post.photos.find((photo) => photo.isCover)?.url ?? post.photos[0]?.url;
  return {
    title,
    description: postDescription(post, language).slice(0, 160),
    alternates: { canonical },
    openGraph: { title, description: postDescription(post, language).slice(0, 160), url: canonical, images: image ? [image] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { city: segment, slug } = await params;
  const city = cityFromSegment(segment);
  if (!city) notFound();
  const language = await languageOf();
  const t = createServerI18n(language).getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  const [post, product] = await Promise.all([getOffer(city, postIdFromSlug(slug)), getPublicProduct(city)]);
  if (!post) notFound();
  const title = postTitle(post, language);
  const canonical = postSlug(slugTitle(post), post.id);
  if (decodeURIComponent(slug) !== canonical) permanentRedirect(`/${segmentFromCity(city)}/posts/${canonical}`);
  const kind = product?.offerKinds.find((item) => item.code === post.offerKind);
  const kindName = kind ? pick(language, kind.nameFr, kind.nameEn) : post.offerKind;
  const facts = detailFacts(post, t);
  const description = postDescription(post, language);
  const photos = [...post.photos].sort((a, b) => a.position - b.position);
  const detail = post as typeof post & {
    amenities?: { code: string; nameEn: string; nameFr: string; groupNameEn: string; groupNameFr: string; icon: string }[];
    houseRulesEn?: string; houseRulesFr?: string; petsPolicy?: string | null; smokingPolicy?: string | null;
    city?: string; latitude?: number | null; longitude?: number | null; ownerSince?: string | null; ownerVerified?: boolean;
  };
  const amenities = detail.amenities ?? [];
  const groups = Object.values(amenities.reduce<Record<string, { name: string; items: typeof amenities }>>((result, item) => {
    const name = language === 'fr' ? item.groupNameFr || item.groupNameEn : item.groupNameEn || item.groupNameFr;
    result[name] = result[name] ?? { name, items: [] };
    return result;
  }, {}));
  const rules = post.offerKind === 'rent_long' ? (language === 'fr' ? detail.houseRulesFr || detail.houseRulesEn : detail.houseRulesEn || detail.houseRulesFr) : '';

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-3 py-6 md:px-6 md:py-10">
      <Link href={`/${segmentFromCity(city)}/posts`} className="text-label text-muted-foreground underline-offset-4 hover:underline">{t('backToList')}</Link>
      <header className="flex flex-col gap-1">
        <p className="text-label text-muted-foreground">{kindName}</p>
        <h1 className="text-[22px] font-semibold md:text-[28px]">{title}</h1>
        <p className="text-title font-semibold tabular-nums">{postPrice(post, language, t('perMonth'), t('priceOnRequest'))}</p>
        <p className="text-body text-muted-foreground">{[pick(language, post.propertyNameFr, post.propertyNameEn), post.neighborhood].filter(Boolean).join(' - ')}</p>
      </header>
      {photos.length > 0 ? (
        <section className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {photos.slice(0, 5).map((photo, index) => (
            <img
              key={photo.id}
              data-post-photo=""
              src={photo.url}
              alt={pick(language, photo.altFr, photo.altEn) || title}
              className={index === 0 ? 'col-span-2 h-[220px] w-full rounded-card object-cover md:h-[300px]' : 'h-[160px] w-full rounded-card object-cover md:h-[146px]'}
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </section>
      ) : null}
      {facts.length > 0 ? (
        <section className="flex flex-col gap-2 rounded-card border border-border bg-card p-4">
          <h2 className="text-title font-semibold">{t('details')}</h2>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.key}><dt className="text-label text-muted-foreground">{fact.label}</dt><dd className="text-body tabular-nums">{fact.value}</dd></div>
            ))}
          </dl>
        </section>
      ) : null}
      {amenities.length > 0 ? (
        <section className="flex flex-col gap-3 rounded-card border border-border bg-card p-4">
          <h2 className="text-title font-semibold">{t('amenities')}</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {groups.map((group) => (
              <div key={group.name}>
                <p className="text-label font-medium text-foreground">{group.name}</p>
                <ul className="mt-1 flex flex-wrap gap-1">
                  {group.items.map((item) => <li key={item.code} className="rounded-md bg-muted px-2 py-1 text-label text-muted-foreground">{language === 'fr' ? item.nameFr || item.nameEn : item.nameEn || item.nameFr}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {detail.latitude !== null && detail.latitude !== undefined && detail.longitude !== null && detail.longitude !== undefined ? (
        <section className="flex flex-col gap-2 rounded-card border border-border bg-card p-4">
          <h2 className="text-title font-semibold">{t('location')}</h2>
          <p className="text-body text-muted-foreground">{[post.neighborhood, detail.city].filter(Boolean).join(', ')}</p>
          <div className="relative h-44 overflow-hidden rounded-card bg-muted">
            <span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive" aria-hidden="true" />
          </div>
          <p className="text-label text-muted-foreground">{t('approximateLocation')}</p>
        </section>
      ) : null}
      {rules || detail.petsPolicy || detail.smokingPolicy ? (
        <section className="flex flex-col gap-2 rounded-card border border-border bg-card p-4">
          <h2 className="text-title font-semibold">{t('houseRules')}</h2>
          {rules ? <p className="whitespace-pre-line text-body text-muted-foreground">{rules}</p> : null}
          {detail.petsPolicy ? <p className="text-body text-muted-foreground">{t('pets')}: {t(`petsOptions.${detail.petsPolicy}`)}</p> : null}
          {detail.smokingPolicy ? <p className="text-body text-muted-foreground">{t('smoking')}: {t(`smokingOptions.${detail.smokingPolicy}`)}</p> : null}
        </section>
      ) : null}
      {description ? (
        <section className="flex flex-col gap-2 rounded-card border border-border bg-card p-4">
          <h2 className="text-title font-semibold">{t('description')}</h2>
          <p className="whitespace-pre-line text-body text-muted-foreground">{description}</p>
          <p className="text-label text-muted-foreground">{t('listedBy')} {post.ownerDisplayName}{detail.ownerVerified ? ` · ${t('verified')}` : ''}</p>
        </section>
      ) : null}
      <PostContact offerId={post.id} />
      <PostEngagement offerId={post.id} city={city} />
      <PostView offerId={post.id} />
    </main>
  );
}
