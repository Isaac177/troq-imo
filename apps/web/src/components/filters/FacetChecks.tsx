'use client';

import { Checkbox, Num } from '@mungini/ui-web';
import { useFacetChecks } from '@/hooks/filters/useFacetChecks';
import { useFilterParams } from '@/hooks/filters/useFilterParams';
import type { FilterOption } from '@/types/filters/filters';

type Props = { param: string; single: boolean; options: FilterOption[] };

export default function FacetChecks({ param, single, options }: Props) {
  const view = useFacetChecks(options);
  const params = useFilterParams();

  return (
    <div className="flex flex-col gap-0.5">
      {view.visible.map((option) => (
        <div key={option.value} className="flex items-center justify-between gap-2">
          <Checkbox checked={option.selected} onCheckedChange={() => (single ? params.setValue(param, option.selected ? null : option.value) : params.toggleValue(param, option.value))} label={option.label} className="min-w-0 flex-1" />
          <span className="text-label tabular-nums text-muted-foreground">
            <Num value={option.count} />
          </span>
        </div>
      ))}
      {view.canExpand ? (
        <button type="button" onClick={view.toggle} className="mt-1 self-start text-label font-medium text-primary transition-colors duration-200 ease-in-out hover:text-primary-hover">
          {view.expanded ? view.labels.less : view.labels.more}
        </button>
      ) : null}
    </div>
  );
}
