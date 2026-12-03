import { createServerI18n } from '@mungini/i18n/server';
import { currentCity, currentLanguage } from '@/services/guest/context.server';
import { getCategoryTree, listListings } from '@/services/guest/listings.server';
import { buildCategories } from '@/utils/layout/categories';
import { toPostCards } from '@/utils/posts/cards';

const PAGE_SIZE = 20;

export const loadHome = async (rawPage: string | undefined) => {
  const page = Math.max(1, Math.floor(Number(rawPage)) || 1);
  const [city, language] = await Promise.all([currentCity(), currentLanguage()]);
  const i18n = createServerI18n(language);
  const posts = i18n.getFixedT(language, 'guestPosts') as unknown as (key: string, options?: { count: number }) => string;
  const shell = i18n.getFixedT(language, 'guestShell') as unknown as (key: string) => string;
  const [tree, result] = await Promise.all([getCategoryTree(city, language), listListings(city, {}, page, PAGE_SIZE, language)]);
  return {
    city,
    page,
    pageSize: PAGE_SIZE,
    total: result?.total ?? 0,
    categories: buildCategories(tree),
    cards: toPostCards(result?.items ?? [], city, language, posts),
    labels: { heading: shell('homeHeading'), empty: shell('emptyHome'), noPhoto: shell('noPhoto') },
  };
};
