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
  imageUrl: string | null;
};

export type HomeCopy = {
  perMonth: string;
  priceOnRequest: string;
  postedAgo: (value: string) => string;
};

export type SortKey = 'relevance' | 'newest' | 'price_asc' | 'price_desc';

export type SellerBadge = 'VERIFIED' | 'BUSINESS';

export type AdvancedFilters = {
  sort: SortKey;
  currency: 'CDF' | 'USD';
  priceMin: string;
  priceMax: string;
  postedWithin: number | null;
  badge: SellerBadge | null;
  region: string | null;
};

export type HomeFilters = AdvancedFilters & {
  query: string;
  category: string | null;
};

export type RegionOption = {
  value: string;
  label: string;
};

export type CategoryChoice = {
  code: string;
  name: string;
  icon: string;
  imageUrl: string | null;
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
