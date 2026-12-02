import type { ListingCard } from '@/services/guest/listings.server';
import type { PostCardData } from '@/types/posts/card';
import { postDateTime } from '@/utils/posts/dates';
import { segmentFromCity } from '@/utils/posts/city';
import { priceLabel } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

const factOf = (attribute: ListingCard['cardAttributes'][number]) => {
  if (attribute.display) return attribute.display;
  const value = typeof attribute.value === 'boolean' ? attribute.label : String(attribute.value);
  return attribute.unit ? `${value} ${attribute.unit}` : `${value} ${attribute.label.toLowerCase()}`;
};

export const toPostCards = (items: ListingCard[], city: string, language: string, t: (key: string) => string): PostCardData[] =>
  items.map((card) => ({
    id: card.id,
    href: `/${segmentFromCity(city)}/posts/${postSlug(card.title, card.id)}`,
    title: card.title,
    price: priceLabel(card.price, language, t('perMonth'), t('priceOnRequest')),
    place: card.regionName ?? '',
    facts: card.cardAttributes.map(factOf).join(' · '),
    coverUrl: card.coverUrl ?? null,
    posted: postDateTime(card.publishedAt ?? '', city),
  }));
