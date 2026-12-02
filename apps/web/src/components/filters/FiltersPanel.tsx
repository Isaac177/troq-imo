'use client';

import FilterGroup from '@/components/filters/FilterGroup';
import FilterGroupBody from '@/components/filters/FilterGroupBody';
import { useFilterGroups } from '@/hooks/filters/useFilterGroups';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import type { ListingFacets } from '@/types/filters/filters';

type Props = { facets: ListingFacets };

export default function FiltersPanel({ facets }: Props) {
  const groups = useFilterGroups(facets);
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
