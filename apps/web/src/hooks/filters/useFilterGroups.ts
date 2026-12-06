import { useTranslation } from '@mungini/i18n';
import type { FilterGroupView, FilterOption, ListingFacets } from '@/types/filters/filters';
import { useFilterParams } from '@/hooks/filters/useFilterParams';

type Translate = (key: string) => string;
type Facet = ListingFacets['filters'][number];

const MAX_STEP = 5;

const stepsOf = (filter: Facet) => {
  if (filter.valueType !== 'INTEGER' || filter.min == null || filter.max == null || filter.min < 0 || filter.max > 20) return null;
  const first = Math.max(1, Math.floor(filter.min));
  const last = Math.min(Math.ceil(filter.max), MAX_STEP);
  return Array.from({ length: Math.max(last - first + 1, 0) }, (_, index) => first + index);
};

const isUseful = (group: FilterGroupView) => {
  if (group.kind === 'checks') return group.options.length > 0;
  if (group.kind === 'range') return group.range.min != null || group.range.selectedMin != null || group.range.selectedMax != null;
  return group.flags.some((flag) => flag.count > 0 || flag.selected);
};

export const useFilterGroups = (facets: ListingFacets): FilterGroupView[] => {
  const { i18n } = useTranslation();
  const params = useFilterParams();
  const t = i18n.getFixedT(i18n.language, 'guestFilters') as unknown as Translate;
  const number = (key: string) => (params.read(key) ? Number(params.read(key)) : null);

  const range = (filter: Facet): FilterGroupView => ({
    kind: 'range',
    key: filter.key,
    title: filter.key === 'price' ? t('price') : filter.label,
    minParam: `${filter.key}_min`,
    maxParam: `${filter.key}_max`,
    unit: filter.key === 'price' ? params.read('currency') || 'CDF' : (filter.unit ?? ''),
    plain: filter.valueType === 'YEAR',
    steps: stepsOf(filter),
    range: { min: filter.min ?? null, max: filter.max ?? null, selectedMin: number(`${filter.key}_min`), selectedMax: number(`${filter.key}_max`), buckets: filter.buckets },
  });

  const optionLabel = (key: string, option: Facet['options'][number]) => {
    if (key === 'posted_within') return t(`posted${option.code}`);
    if (key === 'badge') return t(`badge${option.code}`);
    return option.label;
  };

  const checks = (filter: Facet): FilterGroupView => ({
    kind: 'checks',
    key: filter.key,
    single: filter.key === 'posted_within',
    title: filter.label || (filter.key === 'posted_within' ? t('postedWithin') : filter.key === 'badge' ? t('sellerBadge') : filter.key),
    options: filter.options.map<FilterOption>((option) => ({ value: option.code, label: optionLabel(filter.key, option),  count: option.count, selected: params.list(filter.key).includes(option.code) })),
  });

  const flags: FilterGroupView = {
    kind: 'flags',
    key: 'features',
    title: t('features'),
    flags: facets.filters
      .filter((filter) => filter.widget === 'BOOLEAN')
      .map((filter) => ({ param: filter.key, label: filter.label, count: filter.options.find((option) => option.code === 'true')?.count ?? 0, selected: params.read(filter.key) === 'true' })),
  };

  const groups = facets.filters
    .filter((filter) => filter.widget !== 'BOOLEAN')
    .map((filter) => (filter.widget === 'RANGE' ? range(filter) : checks(filter)));

  return [...groups, flags].filter(isUseful);
};
