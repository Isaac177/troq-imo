import { createServerI18n } from '@mungini/i18n/server';
import { currentLanguage } from '@/services/guest/context.server';
import { getCategoryTree, getListingFacets, listListings } from '@/services/guest/listings.server';
import { buildCategories, categoryHref, categoryTrail, childCategories, categorySlug, findCategory } from '@/utils/layout/categories';
import { formatNumber } from '@mungini/utils';
import { attributeParams, baseParams, pageOf, pickFilters, type RawParams } from '@/utils/filters/params';
import { toPostCards } from '@/utils/posts/cards';
import { cityFromSegment } from '@/utils/posts/city';

const PAGE_SIZE = 20;

type Input = { segment: string; raw: RawParams; slug?: string; seller?: { id: string; name: string; path: string } };

export const categoryMeta = async (segment: string, slug: string) => {
  const city = cityFromSegment(segment);
  if (!city) return null;
  const language = await currentLanguage();
  const category = findCategory(buildCategories(await getCategoryTree(city, language)), slug);
  return category ? { name: category.name, path: `/${segment}/${categorySlug(category.code)}` } : null;
};

export const loadListing = async ({ segment, raw, slug, seller }: Input) => {
  const city = cityFromSegment(segment);
  if (!city) return null;
  const language = await currentLanguage();
  const categories = buildCategories(await getCategoryTree(city, language));
  const category = slug ? findCategory(categories, slug) : null;
  if (slug && !category) return null;
  const filters = pickFilters(raw);
  const page = pageOf(raw);
  const base = { ...baseParams(filters), ...(category ? { category: category.code } : {}) };
  const initial = await getListingFacets(city, base, language);
  const attributes = attributeParams(filters, initial);
  const narrowed = Object.keys(attributes).length > 0;
  const scoped = { ...base, ...attributes };
  const [result, facets] = await Promise.all([
    listListings(city, seller ? { ...scoped, seller: seller.id } : scoped, page, PAGE_SIZE, language),
    narrowed ? getListingFacets(city, scoped, language) : Promise.resolve(initial),
  ]);
  const i18n = createServerI18n(language);
  const posts = i18n.getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  const shell = i18n.getFixedT(language, 'guestShell') as unknown as (key: string) => string;
  const filterText = i18n.getFixedT(language, 'guestFilters') as unknown as (key: string) => string;

  return {
    city,
    page,
    pageSize: PAGE_SIZE,
    total: result?.total ?? 0,
    filters,
    facets,
    categories,
    trail: category ? categoryTrail(categories, category).map((item) => ({ code: item.code, name: item.name, href: categoryHref(segment, item) })) : [],
    children: category ? childCategories(categories, category).map((item) => ({ code: item.code, name: item.name, href: categoryHref(segment, item), count: formatNumber(item.count, language) })) : [],
    path: seller ? seller.path : category ? `/${segment}/${categorySlug(category.code)}` : `/${segment}/posts`,
    title: seller ? seller.name : category ? category.name : posts('title'),
    cards: toPostCards(result?.items ?? [], city, language, posts),
    labels: { noPhoto: shell('noPhoto'), empty: filterText('noResults'), allCategories: shell('allCategories') },
  };
};
