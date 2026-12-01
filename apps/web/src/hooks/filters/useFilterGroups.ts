import { useTranslation } from '@mungini/i18n';
import type { CategoryItem } from '@/types/layout/header';
import type { FilterGroupView, FilterOption, FilterThreshold, OfferFacets } from '@/types/filters/filters';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import { thresholdParam } from '@/utils/filters/params';

type Translate = (key: string) => string;

const hasRange = (group: Extract<FilterGroupView, { kind: 'range' }>) => group.range.min !== null && group.range.min !== undefined;

const isUseful = (group: FilterGroupView) => {
  if (group.kind === 'checks') return group.options.length > 0;
  if (group.kind === 'thresholds') return group.options.some((option) => option.count > 0 || option.selected);
  if (group.kind === 'range') return hasRange(group) || group.range.selectedMin != null || group.range.selectedMax != null;
  return group.flags.some((flag) => flag.count > 0 || flag.selected);
};

export const useFilterGroups = (facets: OfferFacets, categories: CategoryItem[], hidden: string[]): FilterGroupView[] => {
  const { i18n } = useTranslation();
  const params = useFilterParams();
  const t = i18n.getFixedT(i18n.language, 'guestFilters') as unknown as Translate;
  const posts = i18n.getFixedT(i18n.language, 'guestPosts') as unknown as Translate;
  const names = new Map(categories.map((item) => [`${item.param}:${item.code}`, item.name]));
  const french = i18n.language === 'fr';

  const chosen = (minParam: string, maxParam: string, range: OfferFacets['price']) => ({
    ...range,
    selectedMin: params.read(minParam) ? Number(params.read(minParam)) : null,
    selectedMax: params.read(maxParam) ? Number(params.read(maxParam)) : null,
  });

  const checks = (key: string, options: { value: string; count: number; selected: boolean }[], label: (value: string) => string): FilterGroupView => ({
    kind: 'checks',
    key,
    title: t(key),
    options: options.map<FilterOption>((option) => ({ ...option, selected: params.list(key).includes(option.value), label: label(option.value) })),
  });

  const thresholds = (key: string, options: { value: number; count: number; selected: boolean }[], label: (value: number) => string): FilterGroupView => ({
    kind: 'thresholds',
    key,
    title: t(key),
    options: options.map<FilterThreshold>((option) => ({ ...option, selected: params.read(thresholdParam(key)) === String(option.value), label: label(option.value) })),
  });

  const plus = (value: number) => `${value}+`;
  const groups: FilterGroupView[] = [
    checks('offerKind', facets.offerKind, (value) => names.get(`offerKind:${value}`) ?? value),
    checks('propertyType', facets.propertyType, (value) => names.get(`propertyType:${value}`) ?? value),
    { kind: 'range', key: 'price', title: t('price'), minParam: 'minPrice', maxParam: 'maxPrice', unit: 'CDF', range: chosen('minPrice', 'maxPrice', facets.price) },
    thresholds('bedrooms', facets.bedrooms, plus),
    thresholds('bathrooms', facets.bathrooms, plus),
    thresholds('rooms', facets.rooms, plus),
    thresholds('parking', facets.parking, plus),
    { kind: 'range', key: 'area', title: t('area'), minParam: 'areaMin', maxParam: 'areaMax', unit: t('sqm'), range: chosen('areaMin', 'areaMax', facets.area) },
    { kind: 'range', key: 'plotArea', title: t('plotArea'), minParam: 'plotAreaMin', maxParam: 'plotAreaMax', unit: t('sqm'), range: chosen('plotAreaMin', 'plotAreaMax', facets.plotArea) },
    checks('furnished', facets.furnished, (value) => posts(`furnishedOptions.${value}`)),
    checks('condition', facets.condition, (value) => posts(`conditionOptions.${value}`)),
    checks('water', facets.water, (value) => posts(`waterOptions.${value}`)),
    checks('electricity', facets.electricity, (value) => posts(`electricityOptions.${value}`)),
    checks('roadAccess', facets.roadAccess, (value) => posts(`roadOptions.${value}`)),
    checks('pets', facets.pets, (value) => posts(`petsOptions.${value}`)),
    checks('smoking', facets.smoking, (value) => posts(`smokingOptions.${value}`)),
    checks('documentType', facets.documentType, (value) => t(`documents.${value}`)),
    checks('neighborhood', facets.neighborhood, (value) => value),
    checks(
      'amenities',
      facets.amenities.map((item) => ({ value: item.code, count: item.count, selected: item.selected })),
      (value) => {
        const item = facets.amenities.find((entry) => entry.code === value);
        return item ? (french ? item.nameFr || item.nameEn : item.nameEn || item.nameFr) : value;
      },
    ),
    {
      kind: 'flags',
      key: 'features',
      title: t('features'),
      flags: facets.flags.map((flag) => ({ param: flag.code, count: flag.count, selected: params.read(flag.code) === 'true', label: posts(flag.code === 'verifiedOwner' ? 'verified' : flag.code) })),
    },
    thresholds('postedWithin', facets.postedWithin, (value) => t(`posted${value}`)),
  ];

  return groups.filter((group) => !hidden.includes(group.key) && isUseful(group));
};
