import type { ListingDetail } from '@/services/guest/listings.server';
import { categorySlug } from '@/utils/layout/categories';
import { postDateTime, postDay } from '@/utils/posts/dates';
import { priceLabel } from '@/utils/posts/format';
import { segmentFromCity } from '@/utils/posts/city';
import { postSlug } from '@/utils/posts/slug';
import { breadcrumbData, productData } from '@/utils/seo/structuredData';

type Translate = (key: string) => string;
type Input = { post: ListingDetail; language: string; city: string; posts: Translate; page: Translate };

const attributeName = (attribute: ListingDetail['attributes'][number]) => (attribute.display ? `${attribute.label}: ${attribute.display}` : attribute.label);

export const buildPostView = ({ post, language, city, posts, page }: Input) => {
  const segment = segmentFromCity(city);
  const path = `/${segment}/posts/${postSlug(post.title, post.id)}`;

  const trail = post.category.breadcrumb.reduce<{ label: string; href: string; code: string }[]>((result, crumb) => {
    const parent = result.at(-1);
    const code = parent ? `${parent.code}/${crumb.slug}` : crumb.slug;
    return [...result, { label: crumb.name, href: `/${segment}/${categorySlug(code)}`, code }];
  }, []);
  const crumbs = [
    { label: page('home'), href: '/' },
    { label: posts('navPosts'), href: `/${segment}/posts` },
    ...trail.map(({ label, href }) => ({ label, href })),
    { label: post.title },
  ];

  const facts = post.attributes.filter((attribute) => attribute.fact).map((attribute) => ({ key: attribute.key, label: attribute.label, value: attribute.display }));

  const groups = post.groups
    .map((group) => ({
      name: group.label,
      items: post.attributes
        .filter((attribute) => attribute.groupKey === group.key && !attribute.fact)
        .map((attribute) => ({ code: attribute.key, name: attributeName(attribute), icon: '' })),
    }))
    .filter((group) => group.items.length > 0);

  return {
    title: post.title,
    path,
    kindName: post.category.name,
    price: priceLabel(post.price, language, posts('perMonth'), posts('priceOnRequest')),
    place: post.region?.name ?? '',
    locationName: [post.region?.name, post.city].filter(Boolean).join(', '),
    description: post.description,
    posted: postDateTime(post.publishedAt, city),
    expires: postDateTime(post.expiresAt, city),
    sellerSince: postDay(post.seller.since, city),
    crumbs,
    facts,
    groups,
    photos: [...post.photos].sort((a, b) => a.position - b.position).map((photo) => ({ id: photo.id, url: photo.url, alt: photo.alt || post.title })),
    structuredData: [
      breadcrumbData(crumbs),
      productData({
        name: post.title,
        description: post.description,
        path,
        images: post.photos.map((photo) => photo.url),
        price: post.price.usd ? Number(post.price.usd) : post.price.cdf ? Number(post.price.cdf) : null,
        currency: post.price.usd ? 'USD' : 'CDF',
        sellerName: post.seller.displayName,
        published: post.publishedAt ?? null,
        expires: post.expiresAt ?? null,
        city: post.city,
        category: post.category.name,
      }),
    ],
  };
};
