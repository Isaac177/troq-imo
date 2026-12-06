import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { createServerI18n } from '@mungini/i18n/server';
import JsonLd from '@/components/seo/JsonLd';
import ListingView from '@/components/listing/ListingView';
import SellerHeader from '@/components/sellers/SellerHeader';
import { currentLanguage } from '@/services/guest/context.server';
import { loadListing } from '@/services/guest/listing.server';
import { getSeller } from '@/services/guest/sellers.server';
import { sellerMetadata } from '@/services/seo/detailMetadata.server';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { postDay } from '@/utils/posts/dates';
import type { RawParams } from '@/utils/filters/params';
import { postIdFromSlug, postSlug } from '@/utils/posts/slug';
import { sellerData } from '@/utils/seo/structuredData';

type Props = {
  params: Promise<{ city: string; slug: string }>;
  searchParams: Promise<RawParams>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, slug } = await params;
  return sellerMetadata(city, slug);
}

export default async function SellerPage({ params, searchParams }: Props) {
  const { city: segment, slug } = await params;
  const city = cityFromSegment(segment);
  if (!city) notFound();
  const seller = await getSeller(city, postIdFromSlug(slug));
  if (!seller) notFound();
  const canonical = postSlug(seller.displayName, seller.id);
  if (decodeURIComponent(slug) !== canonical) permanentRedirect(`/${segmentFromCity(city)}/sellers/${canonical}`);
  const language = await currentLanguage();
  const i18n = createServerI18n(language);
  const t = i18n.getFixedT(language, 'guestSeller') as unknown as (key: string) => string;
  const path = `/${segmentFromCity(city)}/sellers/${canonical}`;
  const view = await loadListing({ segment, raw: await searchParams, seller: { id: seller.id, name: seller.displayName, path } });
  if (!view) notFound();

  return (
    <>
    <JsonLd data={sellerData(seller.displayName, path, seller.logoUrl ?? null)} />
      <ListingView
        view={view}
        header={
          <SellerHeader
            ownerId={seller.id}
            name={seller.displayName}
            kind={seller.kind}
            kindLabel={t(`kinds.${seller.kind}`)}
            verified={seller.verified}
            verifiedLabel={t('verified')}
            since={postDay(seller.memberSince, city)}
            sinceLabel={t('memberSince')}
            liveOffers={seller.liveOffers}
            liveLabel={t('liveOffers')}
            followers={seller.followers}
            followersLabel={t('followers')}
            contactMask={seller.contactMask}
            logoUrl={seller.logoUrl}
          />
        }
      />
    </>
  );
}
