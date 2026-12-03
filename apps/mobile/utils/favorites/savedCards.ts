import { formatDateTime, formatNumber } from '@mungini/utils';
import type { HomeCard, HomeCopy } from '@/types/home/home';
import type { ListingDetail } from '@/types/post/post';
import { priceText } from '@/utils/home/cards';

const defaultTimeZone = 'Africa/Lubumbashi';
const factLimit = 3;

const factText = (attribute: ListingDetail['attributes'][number], language: string) => {
  if (attribute.display) return attribute.display;
  if (typeof attribute.value === 'boolean') return attribute.value ? attribute.label : '';
  const raw = attribute.value as unknown;
  const numeric = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
  if (Number.isFinite(numeric)) {
    const value = formatNumber(numeric, language);
    return attribute.unit ? `${value} ${attribute.unit}` : `${value} ${attribute.label.toLowerCase()}`;
  }
  return typeof raw === 'string' ? raw : '';
};

export const toSavedCard = (post: ListingDetail, language: string, timeZone: string | undefined, copy: HomeCopy): HomeCard => {
  const cover = [...post.photos].sort((a, b) => a.position - b.position)[0];
  return {
    id: post.id,
    title: post.title,
    price: priceText(post.price, language, copy),
    place: post.region?.name ?? post.city,
    facts: post.attributes
      .filter((attribute) => attribute.onCard)
      .map((attribute) => factText(attribute, language))
      .filter((text) => text !== '')
      .slice(0, factLimit)
      .join(' · '),
    coverUrl: cover?.url ?? null,
    posted: post.publishedAt ? formatDateTime(post.publishedAt, timeZone ?? defaultTimeZone) : '',
  };
};
