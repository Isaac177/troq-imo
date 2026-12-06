import type { Metadata } from 'next';
import { currentLanguage } from '@/services/guest/context.server';
import { getStay } from '@/services/guest/discovery.server';
import { getListing } from '@/services/guest/listings.server';
import { getSeller } from '@/services/guest/sellers.server';
import { loadTextPage } from '@/services/guest/textPage.server';
import { seoCopy } from '@/services/seo/seoCopy.server';
import { buildMetadata } from '@/utils/seo/buildMetadata';
import { shareImage } from '@/utils/seo/site';
import { clipText } from '@/utils/seo/text';
import { cityFromSegment, segmentFromCity } from '@/utils/posts/city';
import { postIdFromSlug, postSlug } from '@/utils/posts/slug';

export const postDetailMetadata = async (segment: string, slug: string): Promise<Metadata> => {
  const city = cityFromSegment(segment);
  if (!city) return {};
  const language = await currentLanguage();
  const post = await getListing(city, postIdFromSlug(slug), language);
  if (!post) return {};
  const t = seoCopy(language);
  const cityName = t(`cities.${city}`);
  const description = clipText(post.description) || t('post.fallbackDescription', { title: post.title, city: cityName });
  const currency = post.price.usd ? 'USD' : 'CDF';
  const price = post.price.usd ?? post.price.cdf ?? null;
  const metadata = buildMetadata({
    title: post.title,
    description,
    path: `/${segmentFromCity(city)}/posts/${postSlug(post.title, post.id)}`,
    language,
    type: 'article',
    image: shareImage(`/og/post/${encodeURIComponent(post.id)}?city=${city}`, post.title),
    publishedTime: post.publishedAt,
    expirationTime: post.expiresAt,
    other: price === null ? undefined : { 'product:price:amount': String(price), 'product:price:currency': currency },
  });
  return metadata;
};

export const sellerMetadata = async (segment: string, slug: string): Promise<Metadata> => {
  const city = cityFromSegment(segment);
  if (!city) return {};
  const language = await currentLanguage();
  const seller = await getSeller(city, postIdFromSlug(slug));
  if (!seller) return {};
  const t = seoCopy(language);
  return buildMetadata({
    title: t('seller.title', { name: seller.displayName }),
    description: t('seller.description', { name: seller.displayName, count: seller.liveOffers, city: t(`cities.${city}`) }),
    path: `/${segmentFromCity(city)}/sellers/${postSlug(seller.displayName, seller.id)}`,
    language,
    image: seller.logoUrl ? shareImage(`/og/seller/${encodeURIComponent(seller.id)}?city=${city}`, seller.displayName) : undefined,
  });
};

export const textPageMetadata = async (slug: 'privacy' | 'terms'): Promise<Metadata> => {
  const language = await currentLanguage();
  const [page, t] = [await loadTextPage(slug), seoCopy(language)];
  const title = page ? (language === 'fr' ? page.titleFr : page.titleEn) : t(`pages.${slug}`);
  return buildMetadata({ title: title || t(`pages.${slug}`), description: t(`pages.${slug}Description`), path: `/${slug}`, language });
};

export const stayMetadata = async (propertyId: string, requestedCity: string | undefined): Promise<Metadata> => {
  const city = requestedCity === 'KIN' ? 'KIN' : 'GOMA';
  const language = await currentLanguage();
  const stay = await getStay(city, propertyId, language);
  if (!stay) return {};
  const t = seoCopy(language);
  const cover = stay.media[0]?.url;
  return buildMetadata({
    title: stay.name,
    description: clipText(stay.description) || t('stay.description', { name: stay.name, city: t(`cities.${city}`) }),
    path: `/stays/${propertyId}${city === 'KIN' ? '?city=KIN' : ''}`,
    language,
    image: cover ? { url: cover, width: 1200, height: 630, alt: stay.name } : undefined,
  });
};
