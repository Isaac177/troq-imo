import type { PublicOfferDetail, PublicProduct } from '@/services/guest/offers.server';
import { siteUrl } from '@/env';
import { cityTimeZone, postDateTime, postDay } from '@/utils/posts/dates';
import { detailFacts, pick, postDescription, postPrice, postTitle, slugTitle } from '@/utils/posts/format';
import { segmentFromCity } from '@/utils/posts/city';
import { categorySlug } from '@/utils/layout/categories';
import { postSlug } from '@/utils/posts/slug';

type Translate = (key: string) => string;
type Input = { post: PublicOfferDetail; product: PublicProduct | null; language: string; city: string; posts: Translate; filters: Translate; page: Translate };

export const buildPostView = ({ post, product, language, city, posts, filters, page }: Input) => {
  const segment = segmentFromCity(city);
  const title = postTitle(post, language);
  const path = `/${segment}/posts/${postSlug(slugTitle(post), post.id)}`;
  const kind = product?.offerKinds.find((item) => item.code === post.offerKind);
  const kindName = kind ? pick(language, kind.nameFr, kind.nameEn) : post.offerKind;
  const type = product?.propertyTypes.find((item) => item.code === post.propertyType);
  const typeName = type ? pick(language, type.nameFr, type.nameEn) : '';

  const crumbs = [
    { label: page('home'), href: '/' },
    { label: posts('navPosts'), href: `/${segment}/posts` },
    { label: kindName, href: `/${segment}/${categorySlug(post.offerKind)}` },
    ...(post.propertyType ? [{ label: typeName || post.propertyType, href: `/${segment}/${categorySlug(post.propertyType)}` }] : []),
    { label: title },
  ];

  const facts = [
    ...(typeName ? [{ key: 'propertyType', label: filters('propertyType'), value: typeName }] : []),
    ...detailFacts(post, posts).map((fact) => (fact.key === 'documentType' ? { ...fact, value: filters(`documents.${String(fact.value)}`) } : fact)),
  ];

  const groups = Object.values(
    post.amenities.reduce<Record<string, { name: string; items: { code: string; name: string; icon: string }[] }>>((result, item) => {
      const name = pick(language, item.groupNameFr, item.groupNameEn);
      result[name] = result[name] ?? { name, items: [] };
      result[name].items.push({ code: item.code, name: pick(language, item.nameFr, item.nameEn), icon: item.icon });
      return result;
    }, {}),
  );

  const rules = pick(language, post.houseRulesFr, post.houseRulesEn);
  const policies = [
    ...(post.petsPolicy ? [{ key: 'pets', label: posts('pets'), value: posts(`petsOptions.${post.petsPolicy}`) }] : []),
    ...(post.smokingPolicy ? [{ key: 'smoking', label: posts('smoking'), value: posts(`smokingOptions.${post.smokingPolicy}`) }] : []),
  ];

  return {
    title,
    path,
    kindName,
    price: postPrice(post, language, posts('perMonth'), posts('priceOnRequest')),
    place: [pick(language, post.propertyNameFr, post.propertyNameEn), post.neighborhood].filter(Boolean).join(' - '),
    locationName: [post.neighborhood, post.city].filter(Boolean).join(', '),
    description: postDescription(post, language),
    posted: postDateTime(post.publishedAt, city),
    expires: postDateTime(post.expiresAt, city),
    ownerSince: postDay(post.ownerSince, city),
    timeZone: cityTimeZone(city),
    crumbs,
    facts,
    groups,
    rules,
    policies,
    photos: [...post.photos].sort((a, b) => a.position - b.position).map((photo) => ({ id: photo.id, url: photo.url, alt: pick(language, photo.altFr, photo.altEn) || title })),
    jsonLd: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.label, ...(crumb.href ? { item: `${siteUrl}${crumb.href}` } : {}) })),
    }),
  };
};
