import { createServerI18n } from '@mungini/i18n/server';
import { currentLanguage } from '@/services/guest/context.server';
import { getPublicProduct, listOffers, type OfferFilters } from '@/services/guest/offers.server';
import { buildCategories, categorySlug, findCategory } from '@/utils/layout/categories';
import { toPostCards } from '@/utils/posts/cards';
import { cityFromSegment } from '@/utils/posts/city';

const PAGE_SIZE = 20;

const baseFilters: OfferFilters = { page: 1, pageSize: PAGE_SIZE, offerKind: '', propertyType: '', q: '', bedroomsMin: '', furnished: '', parkingMin: '', minPrice: '', maxPrice: '', amenities: '' };

export const loadCategory = async (segment: string, slug: string, rawPage: string | undefined) => {
  const city = cityFromSegment(segment);
  if (!city) return null;
  const language = await currentLanguage();
  const product = await getPublicProduct(city);
  const category = findCategory(buildCategories(product, language), slug);
  if (!category) return null;
  const page = Math.max(1, Math.floor(Number(rawPage)) || 1);
  const filters = { ...baseFilters, page, [category.param]: category.code };
  const result = await listOffers(city, filters);
  const i18n = createServerI18n(language);
  const posts = i18n.getFixedT(language, 'guestPosts') as unknown as (key: string) => string;
  const shell = i18n.getFixedT(language, 'guestShell') as unknown as (key: string) => string;

  return {
    city,
    page,
    pageSize: PAGE_SIZE,
    total: result?.total ?? 0,
    name: category.name,
    path: `/${segment}/${categorySlug(category.code)}`,
    cards: toPostCards(result?.items ?? [], city, language, posts),
    labels: { empty: shell('emptyCategory'), noPhoto: shell('noPhoto') },
  };
};
