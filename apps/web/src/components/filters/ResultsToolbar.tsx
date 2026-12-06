'use client';

import { useFormatNumber } from '@mungini/ui-web';
import FiltersDrawer from '@/components/filters/FiltersDrawer';
import CurrencySelect from '@/components/filters/CurrencySelect';
import SortSelect from '@/components/filters/SortSelect';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import type { ListingFacets } from '@/types/filters/filters';

type Props = { facets: ListingFacets; total: number };

export default function ResultsToolbar({ facets, total }: Props) {
  const labels = useFilterLabels();
  const format = useFormatNumber();

  return (
    <div className="flex items-center justify-between gap-2">
      <p className="text-body text-muted-foreground">{labels.results(total, format(total))}</p>
      <div className="flex items-center gap-2">
        <CurrencySelect />
        <SortSelect />
        <FiltersDrawer facets={facets} total={total} />
      </div>
    </div>
  );
}
