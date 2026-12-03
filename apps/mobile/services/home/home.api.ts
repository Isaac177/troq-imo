import type { SessionClient } from '@mungini/session';
import type { CategoryNode, HomeFilters, ListingPage } from '@/types/home/home';

export const homePageSize = 20;

export const listHomeListings = async (
  client: SessionClient,
  page: number,
  language: string,
  filters: HomeFilters,
): Promise<ListingPage> => {
  const result = await client.api.GET('/api/public/listings', {
    params: {
      query: {
        page,
        pageSize: homePageSize,
        lang: language,
        ...(filters.query ? { q: filters.query } : {}),
        ...(filters.category ? { category: filters.category } : {}),
      },
    },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'HOME_LOAD_FAILED');
  return result.data.data;
};

export const listHomeCategories = async (client: SessionClient, language: string): Promise<CategoryNode[]> => {
  const result = await client.api.GET('/api/public/categories', {
    params: { query: { lang: language } },
  });
  if (!result.data) throw new Error(result.error?.error.code ?? 'CATEGORIES_LOAD_FAILED');
  return result.data.data;
};
