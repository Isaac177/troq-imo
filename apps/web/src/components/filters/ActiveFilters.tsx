'use client';

import { X } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { useActiveChips } from '@/hooks/filters/useActiveChips';
import { useFilterGroups } from '@/hooks/filters/useFilterGroups';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import type { OfferFacets } from '@/types/filters/filters';
import type { CategoryItem } from '@/types/layout/header';

type Props = { facets: OfferFacets; categories: CategoryItem[]; hidden: string[] };

export default function ActiveFilters({ facets, categories, hidden }: Props) {
  const groups = useFilterGroups(facets, categories, hidden);
  const chips = useActiveChips(groups);
  const labels = useFilterLabels();
  const params = useFilterParams();

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.remove}
          aria-label={`${labels.remove}: ${chip.label}`}
          title={labels.remove}
          className="flex h-7 items-center gap-1 rounded-lg bg-accent px-2 text-label font-medium text-foreground transition-colors duration-200 ease-in-out hover:bg-muted"
        >
          {chip.label}
          <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </button>
      ))}
      <Button variant="ghost" size="sm" onClick={params.clearAll}>
        {labels.clearAll}
      </Button>
    </div>
  );
}
