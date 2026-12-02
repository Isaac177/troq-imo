import { Checkbox } from '../form/Checkbox';
import { Num } from '../display/Num';
import type { FilterFieldProps } from './filterFieldTypes';

export const MultiFilterField = ({ definition, controls, options = [], counts }: FilterFieldProps) => {
  const selected = controls.valuesOf(definition.key);
  return (
    <div role="group" aria-label={definition.label} className="flex max-h-60 flex-col gap-0.5 overflow-y-auto">
      {options.map((option) => (
        <div key={option.code} className="flex items-center justify-between gap-2">
          <Checkbox checked={selected.includes(option.code)} onCheckedChange={() => controls.toggle(definition.key, option.code)} label={option.label} className="min-w-0 flex-1" />
          {counts && counts[option.code] !== undefined ? (
            <span className="text-label tabular-nums text-muted-foreground">
              <Num value={counts[option.code]} />
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
};
