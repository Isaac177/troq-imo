import type { PublicOfferItem } from '@/services/guest/offers.server';
import type { PostCardData } from '@/types/posts/card';
import { postDateTime } from '@/utils/posts/dates';
import { segmentFromCity } from '@/utils/posts/city';
import { pick, postCardFacts, postPrice, postTitle, slugTitle } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

export const toPostCards = (items: PublicOfferItem[], city: string, language: string, t: (key: string) => string): PostCardData[] =>
  items.map((post) => ({
    id: post.id,
    href: `/${segmentFromCity(city)}/posts/${postSlug(slugTitle(post), post.id)}`,
    title: postTitle(post, language),
    price: postPrice(post, language, t('perMonth'), t('priceOnRequest')),
    place: [pick(language, post.propertyNameFr, post.propertyNameEn), post.neighborhood].filter(Boolean).join(' - '),
    facts: postCardFacts(post, language, t),
    coverUrl: post.coverPhotoUrl ?? null,
    posted: postDateTime(post.publishedAt, city),
  }));
