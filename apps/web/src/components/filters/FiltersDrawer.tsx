'use client';

import { SlidersHorizontal } from 'lucide-react';
import { Badge, Button, Num, SlideUpDrawer } from '@mungini/ui-web';
import FiltersPanel from '@/components/filters/FiltersPanel';
import { useFilterLabels } from '@/hooks/filters/useFilterLabels';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import { useFiltersDrawer } from '@/hooks/filters/useFiltersDrawer';
import type { ListingFacets } from '@/types/filters/filters';

type Props = { facets: ListingFacets; total: number };

export default function FiltersDrawer({ facets, total }: Props) {
  const drawer = useFiltersDrawer();
  const labels = useFilterLabels();
  const params = useFilterParams();

  return (
    <>
      <Button variant="outline" size="sm" icon={<SlidersHorizontal />} onClick={() => drawer.setOpen(true)} className="lg:hidden">
        {labels.title}
        {params.activeCount > 0 ? <Badge>{params.activeCount}</Badge> : null}
      </Button>
      <SlideUpDrawer
        open={drawer.open}
        onOpenChange={drawer.setOpen}
        title={labels.title}
        footer={
          <>
            {params.activeCount > 0 ? (
              <Button variant="outline" onClick={params.clearAll}>
                {labels.clearAll}
              </Button>
            ) : null}
            <Button variant="primary" onClick={drawer.close}>
              {labels.show} (<Num value={total} />)
            </Button>
          </>
        }
      >
        <FiltersPanel facets={facets} />
      </SlideUpDrawer>
    </>
  );
}
