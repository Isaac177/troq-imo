import { formatDay } from '@mungini/utils';
import { siteUrl } from '@/env';
import type { ListingDetail, PostCopy, PostView } from '@/types/post/post';
import { priceText } from '@/utils/home/cards';
import { attributeIcon } from '@/utils/post/attributeIcon';
import { citySegment, postSlug } from '@/utils/post/slug';

const defaultTimeZone = 'Africa/Lubumbashi';

type Input = { post: ListingDetail; language: string; city: string; timeZone: string | undefined; copy: PostCopy };

const factValue = (value: string | number | boolean | null | undefined, yes: string) => {
  if (typeof value === 'boolean') return value ? yes : '';
  return String(value ?? '');
};

export const buildPostView = ({ post, language, city, timeZone, copy }: Input, yes: string): PostView => {
  const zone = timeZone ?? defaultTimeZone;

  const facts = post.attributes
    .filter((attribute) => attribute.fact)
    .map((attribute) => ({ key: attribute.key, label: attribute.label, value: attribute.display || factValue(attribute.value as never, yes), icon: attributeIcon(attribute.key) }))
    .filter((fact) => fact.value !== '');

  const groups = post.groups
    .map((group) => ({
      name: group.label,
      items: post.attributes
        .filter((attribute) => attribute.groupKey === group.key && !attribute.fact)
        .map((attribute) => {
          const list = Array.isArray(attribute.value);
          return {
            code: attribute.key,
            label: attribute.label,
            value: attribute.display && !list ? attribute.display : null,
            chips: list && attribute.display ? attribute.display.split(', ').filter(Boolean) : [],
            icon: attributeIcon(attribute.key),
          };
        }),
    }))
    .filter((group) => group.items.length > 0);

  return {
    id: post.id,
    title: post.title,
    kind: post.category.name,
    price: priceText(post.price, language, { perMonth: copy.perMonth, priceOnRequest: copy.priceOnRequest }),
    place: post.region?.name ?? '',
    locationName: [post.region?.name, post.city].filter(Boolean).join(', '),
    description: post.description,
    posted: post.publishedAt ? copy.postedAgo(post.publishedAt) : '',
    recordNumber: post.recordNumber,
    contactMask: post.contactMask ?? null,
    addressHidden: post.addressHidden,
    phoneHidden: post.phoneHidden,
    sellerId: post.seller.id,
    sellerName: post.seller.displayName,
    sellerSince: post.seller.since ? formatDay(post.seller.since, zone) : '',
    latitude: post.location?.lat ?? null,
    longitude: post.location?.lon ?? null,
    photos: [...post.photos].sort((a, b) => a.position - b.position).map((photo) => ({ id: photo.id, url: photo.url, alt: photo.alt || post.title })),
    facts,
    groups,
    shareUrl: `${siteUrl}/${citySegment(city)}/posts/${postSlug(post.title, post.id)}?ref=share`,
  };
};
