import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import PostActions from '@/components/post/PostActions';
import PostAmenities from '@/components/post/PostAmenities';
import PostBreadcrumb from '@/components/post/PostBreadcrumb';
import PostFacts from '@/components/post/PostFacts';
import PostLocation from '@/components/post/PostLocation';
import PostSection from '@/components/post/PostSection';
import PostSeller from '@/components/post/PostSeller';
import PostSummary from '@/components/post/PostSummary';
import PostGallery from '@/components/gallery/PostGallery';
import PostEngagement from '@/components/posts/PostEngagement';
import PostView from '@/components/posts/PostView';
import { getOffer, getPublicProduct } from '@/services/guest/offers.server';
import { buildPostView } from '@/utils/posts/postView';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { postDescription, postTitle, slugTitle } from '@/utils/posts/format';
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
  const i18n = createServerI18n(language);
  const translator = (namespace: string) => i18n.getFixedT(language, namespace as 'guestPosts') as unknown as (key: string) => string;
  const [post, product] = await Promise.all([getOffer(city, postIdFromSlug(slug)), getPublicProduct(city)]);
  if (!post) notFound();
  const canonical = postSlug(slugTitle(post), post.id);
  if (decodeURIComponent(slug) !== canonical) permanentRedirect(`/${segmentFromCity(city)}/posts/${canonical}`);
  const posts = translator('guestPosts');
  const page = translator('guestPost');
  const view = buildPostView({ post, product, language, city, posts, filters: translator('guestFilters'), page });

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pb-12 pt-2 md:gap-6 md:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: view.jsonLd }} />
      <PostBreadcrumb label={page('breadcrumb')} items={view.crumbs} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <PostGallery photos={view.photos} empty={page('noPhotos')} />
        </div>
        <aside className="no-scrollbar flex flex-col gap-5 lg:sticky lg:top-[88px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mx-3 lg:max-h-[calc(100dvh-104px)] lg:self-start lg:overflow-y-auto lg:px-3">
          <PostSummary kind={view.kindName} title={view.title} price={view.price} place={view.place} posted={view.posted} postedLabel={page('postedOn')} expires={view.expires} expiresLabel={page('validUntil')} verified={post.ownerVerified} verifiedLabel={posts('verified')} recordNumber={post.recordNumber} recordNumberLabel={page('recordNumber')} />
          <PostActions offerId={post.id} city={city} path={view.path} title={view.title} contactMask={post.contactMask} />
          <PostSeller title={page('seller')} name={post.ownerDisplayName} since={view.ownerSince} sinceLabel={page('memberSince')} verified={post.ownerVerified} verifiedLabel={posts('verified')} href={`/${segmentFromCity(city)}/sellers/${postSlug(post.ownerDisplayName, post.ownerId)}`} actionLabel={translator('guestSeller')('viewProfile')} />
        </aside>
        <div className="flex min-w-0 flex-col divide-y divide-border lg:col-start-1 lg:row-start-2">
          {view.description ? (
            <PostSection title={posts('description')}>
              <p className="whitespace-pre-line text-body leading-relaxed text-muted-foreground">{view.description}</p>
            </PostSection>
          ) : null}
          {view.facts.length > 0 ? (
            <PostSection title={posts('details')}>
              <PostFacts facts={view.facts} language={language} yes={page('yes')} />
            </PostSection>
          ) : null}
          {view.groups.length > 0 ? (
            <PostSection title={posts('amenities')}>
              <PostAmenities groups={view.groups} />
            </PostSection>
          ) : null}
          {view.rules || view.policies.length > 0 ? (
            <PostSection title={page('policies')}>
              {view.policies.length > 0 ? <PostFacts facts={view.policies} language={language} yes={page('yes')} /> : null}
              {view.rules ? <p className="whitespace-pre-line text-body leading-relaxed text-muted-foreground">{view.rules}</p> : null}
            </PostSection>
          ) : null}
          <PostSection title={posts('location')}>
            <PostLocation place={view.locationName} note={posts('approximateLocation')} latitude={post.latitude} longitude={post.longitude} mapsLabel={page('openInMaps')} />
          </PostSection>
        </div>
      </div>
      <PostEngagement offerId={post.id} city={city} />
      <PostView offerId={post.id} />
    </main>
  );
}
