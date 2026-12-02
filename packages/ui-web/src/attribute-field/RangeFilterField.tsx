import { AmountInput } from '../form/AmountInput';
import { Input } from '../form/Input';
import type { FilterFieldProps } from './filterFieldTypes';
import { useRangeFilter } from './useRangeFilter';

export const RangeFilterField = ({ definition, controls }: FilterFieldProps) => {
  const view = useRangeFilter(definition, controls);
  return (
    <div role="group" aria-label={definition.label} className="grid grid-cols-2 gap-2">
      {view.plain ? (
        <>
          <Input inputMode="numeric" maxLength={4} value={view.min} onChange={view.changeMinYear} placeholder={view.copy.from} aria-label={`${definition.label} ${view.copy.from}`} className="tabular-nums" />
          <Input inputMode="numeric" maxLength={4} value={view.max} onChange={view.changeMaxYear} placeholder={view.copy.to} aria-label={`${definition.label} ${view.copy.to}`} className="tabular-nums" />
        </>
      ) : (
        <>
          <AmountInput value={view.min} onValueChange={view.setMin} unit={view.unit} fractionDigits={view.fractionDigits} placeholder={view.copy.from} ariaLabel={`${definition.label} ${view.copy.from}`} />
          <AmountInput value={view.max} onValueChange={view.setMax} unit={view.unit} fractionDigits={view.fractionDigits} placeholder={view.copy.to} ariaLabel={`${definition.label} ${view.copy.to}`} />
        </>
      )}
    </div>
  );
};
