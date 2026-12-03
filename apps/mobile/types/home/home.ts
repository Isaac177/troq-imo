import type { components } from '@mungini/api';

export type ListingCard = components['schemas']['ListingCard'];
export type CategoryNode = components['schemas']['CategoryNode'];

export type ListingPage = {
  items: ListingCard[];
  total: number;
  page: number;
  pageSize: number;
};

export type HomeCard = {
  id: string;
  title: string;
  price: string;
  place: string;
  facts: string;
  coverUrl: string | null;
  posted: string;
};

export type HomeCategory = {
  code: string;
  name: string;
  icon: string;
};

export type HomeCopy = {
  perMonth: string;
  priceOnRequest: string;
};

export type HomeFilters = {
  query: string;
  category: string | null;
};

export type CategoryChoice = {
  code: string;
  name: string;
  icon: string;
  count: number;
};

export type CategoryBranch = CategoryChoice & {
  children: CategoryChoice[];
};

export type CategoryOption = {
  code: string;
  name: string;
  level: number;
};
