import { Num } from '../display/Num';
import { Switch } from '../form/Switch';
import type { FilterFieldProps } from './filterFieldTypes';

export const BooleanFilterField = ({ definition, controls, counts }: FilterFieldProps) => (
  <div className="flex items-center justify-between gap-2">
    <Switch checked={controls.valueOf(definition.key) === 'true'} onCheckedChange={(checked) => controls.setBoolean(definition.key, checked)} label={definition.label} />
    {counts && counts.true !== undefined ? (
      <span className="text-label tabular-nums text-muted-foreground">
        <Num value={counts.true} />
      </span>
    ) : null}
  </div>
);
