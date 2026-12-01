'use client';

import { Num, Switch } from '@mungini/ui-web';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import type { FilterFlag } from '@/types/filters/filters';

type Props = { flags: FilterFlag[] };

export default function FacetFlags({ flags }: Props) {
  const params = useFilterParams();

  return (
    <div className="flex flex-col gap-1">
      {flags
        .filter((flag) => flag.count > 0 || flag.selected)
        .map((flag) => (
          <div key={flag.param} className="flex items-center justify-between gap-2">
            <Switch checked={flag.selected} onCheckedChange={(checked) => params.setValue(flag.param, checked ? 'true' : null)} label={flag.label} />
            <span className="text-label tabular-nums text-muted-foreground">
              <Num value={flag.count} />
            </span>
          </div>
        ))}
    </div>
  );
}
