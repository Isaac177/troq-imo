import type { ListingCard } from '@/services/guest/listings.server';
import type { PostCardData } from '@/types/posts/card';
import { formatNumber, timeAgo } from '@mungini/utils';
import { segmentFromCity } from '@/utils/posts/city';
import { priceLabel } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

const valueOf = (attribute: ListingCard['cardAttributes'][number], language: string) => {
  if (typeof attribute.value === 'boolean') return attribute.label;
  if (typeof attribute.value === 'number') return attribute.valueType === 'YEAR' ? String(attribute.value) : formatNumber(attribute.value, language);
  return String(attribute.value);
};

const factOf = (language: string) => (attribute: ListingCard['cardAttributes'][number]) => {
  if (attribute.display) return attribute.display;
  const value = valueOf(attribute, language);
  if (attribute.valueType === 'YEAR') return value;
  return attribute.unit ? `${value} ${attribute.unit}` : `${value} ${attribute.label.toLowerCase()}`;
};

const postedAgo = (value: string | null | undefined, t: (key: string, options?: { count: number }) => string) => {
  const ago = timeAgo(value);
  if (!ago) return '';
  return ago.unit === 'now' ? t('postedAgo.now') : t(`postedAgo.${ago.unit}`, { count: ago.count });
};

export const toPostCards = (items: ListingCard[], city: string, language: string, t: (key: string, options?: { count: number }) => string): PostCardData[] =>
  items.map((card) => ({
    id: card.id,
    href: `/${segmentFromCity(city)}/posts/${postSlug(card.title, card.id)}`,
    title: card.title,
    price: priceLabel(card.price, language, t('perMonth'), t('priceOnRequest')),
    place: card.regionName ?? '',
    facts: card.cardAttributes.map(factOf(language)).join(' · '),
    coverUrl: card.coverUrl ?? null,
    posted: postedAgo(card.publishedAt, t),
  }));
