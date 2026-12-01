import { createServerI18n } from '@mungini/i18n/server';
import { currentLanguage } from '@/services/guest/context.server';
import { getFacets, getPublicProduct, listOffers } from '@/services/guest/offers.server';
import { buildCategories, categorySlug, findCategory } from '@/utils/layout/categories';
import { pageOf, pickFilters, type RawParams } from '@/utils/filters/params';
import { toPostCards } from '@/utils/posts/cards';
import { cityFromSegment } from '@/utils/posts/city';

const PAGE_SIZE = 20;

type Input = { segment: string; raw: RawParams; slug?: string; seller?: { id: string; name: string; path: string } };

export const categoryMeta = async (segment: string, slug: string) => {
  const city = cityFromSegment(segment);
  if (!city) return null;
  const language = await currentLanguage();
  const category = findCategory(buildCategories(await getPublicProduct(city), language), slug);
  return category ? { name: category.name, path: `/${segment}/${categorySlug(category.code)}` } : null;
};

export const loadListing = async ({ segment, raw, slug, seller }: Input) => {
  const city = cityFromSegment(segment);
  if (!city) return null;
  const language = await currentLanguage();
  const categories = buildCategories(await getPublicProduct(city), language);
  const category = slug ? findCategory(categories, slug) : null;
  if (slug && !category) return null;
  const filters = pickFilters(raw);
  const page = pageOf(raw);
  const scoped = category ? { ...filters, [category.param]: category.code } : filters;
  const params = seller ? { ...scoped, seller: seller.id } : scoped;
  const [result, facets] = await Promise.all([listOffers(city, params, page, PAGE_SIZE), getFacets(city, params)]);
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
    hidden: category ? [category.param] : [],
    path: seller ? seller.path : category ? `/${segment}/${categorySlug(category.code)}` : `/${segment}/posts`,
    title: seller ? seller.name : category ? category.name : posts('title'),
    cards: toPostCards(result?.items ?? [], city, language, posts),
    labels: { noPhoto: shell('noPhoto'), empty: filterText('noResults') },
  };
};
