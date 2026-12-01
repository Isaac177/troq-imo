'use client';

import FilterGroup from '@/components/filters/FilterGroup';
import FilterGroupBody from '@/components/filters/FilterGroupBody';
import { useFilterGroups } from '@/hooks/filters/useFilterGroups';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import type { CategoryItem } from '@/types/layout/header';
import type { OfferFacets } from '@/types/filters/filters';

type Props = { facets: OfferFacets; categories: CategoryItem[]; hidden: string[] };

export default function FiltersPanel({ facets, categories, hidden }: Props) {
  const groups = useFilterGroups(facets, categories, hidden);
  const labels = useFilterLabels();

  return (
    <div className="flex flex-col divide-y divide-border">
      {groups.map((group, index) => (
        <FilterGroup key={group.key} title={group.title} defaultOpen={index < 6}>
          <FilterGroupBody group={group} minLabel={labels.min} maxLabel={labels.max} />
        </FilterGroup>
      ))}
    </div>
  );
}
