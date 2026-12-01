import type { PublicProduct } from '@/services/guest/offers.server';
import type { CategoryItem } from '@/types/layout/header';
import { pick } from '@/utils/posts/format';

export const buildCategories = (product: PublicProduct | null, language: string): CategoryItem[] => [
  ...(product?.offerKinds ?? []).map((item) => ({ code: item.code, name: pick(language, item.nameFr, item.nameEn), icon: item.icon, param: 'offerKind' as const })),
  ...(product?.propertyTypes ?? []).map((item) => ({ code: item.code, name: pick(language, item.nameFr, item.nameEn), icon: item.icon, param: 'propertyType' as const })),
];

export const categorySlug = (code: string) => code.toLowerCase().replace(/_/g, '-');

export const categoryHref = (segment: string, item: CategoryItem) => `/${segment}/${categorySlug(item.code)}`;

export const findCategory = (categories: CategoryItem[], slug: string) => categories.find((item) => categorySlug(item.code) === slug) ?? null;

export const categoryImage = (code: string) => `/categories/${categorySlug(code)}.png`;
