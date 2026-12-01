'use client';

import { useFormatNumber } from '@mungini/ui-web';
import FiltersDrawer from '@/components/filters/FiltersDrawer';
import SortSelect from '@/components/filters/SortSelect';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import type { OfferFacets } from '@/types/filters/filters';
import type { CategoryItem } from '@/types/layout/header';

type Props = { facets: OfferFacets; categories: CategoryItem[]; hidden: string[]; total: number };

export default function ResultsToolbar({ facets, categories, hidden, total }: Props) {
  const labels = useFilterLabels();
  const format = useFormatNumber();

  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-body text-muted-foreground">{labels.results(total, format(total))}</p>
      <div className="flex items-center gap-2">
        <SortSelect />
        <FiltersDrawer facets={facets} categories={categories} hidden={hidden} />
      </div>
    </div>
  );
}
