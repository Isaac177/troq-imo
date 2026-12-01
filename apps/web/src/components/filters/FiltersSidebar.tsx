'use client';

import { Button } from '@mungini/ui-web';
import FiltersPanel from '@/components/filters/FiltersPanel';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import type { OfferFacets } from '@/types/filters/filters';
import type { CategoryItem } from '@/types/layout/header';

type Props = { facets: OfferFacets; categories: CategoryItem[]; hidden: string[] };

export default function FiltersSidebar({ facets, categories, hidden }: Props) {
  const labels = useFilterLabels();
  const params = useFilterParams();

  return (
    <aside className="scroll-gutter sticky top-[72px] hidden max-h-[calc(100dvh-88px)] w-[280px] shrink-0 flex-col gap-1 self-start overflow-y-auto pr-3 lg:flex">
      <div className="flex h-8 items-center justify-between">
        <h2 className="text-title font-semibold">{labels.title}</h2>
        {params.activeCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={params.clearAll}>
            {labels.clearAll}
          </Button>
        ) : null}
      </div>
      <FiltersPanel facets={facets} categories={categories} hidden={hidden} />
    </aside>
  );
}
