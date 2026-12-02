import type { CategoryNode, CategorySchema, OptionPage } from '@mungini/types';

export type FetchCategoryTree = (city: string) => Promise<CategoryNode[]>;

export type FetchCategorySchema = (categoryId: string, city: string) => Promise<CategorySchema>;

export type OptionQuery = {
  optionSet: string;
  parentCode: string | null;
  q: string;
  page: number;
  pageSize: number;
};

export type FetchOptions = (query: OptionQuery) => Promise<OptionPage>;
