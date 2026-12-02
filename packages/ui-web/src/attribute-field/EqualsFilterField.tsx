import { SearchableSelect } from '../form/SearchableSelect';
import { OptionChip } from './OptionChip';
import type { FilterFieldProps } from './filterFieldTypes';
import { useEqualsFilter } from './useEqualsFilter';

export const EqualsFilterField = ({ definition, controls, options = [] }: FilterFieldProps) => {
  const view = useEqualsFilter(definition.key, options, controls);
  if (!view.asChips) {
    return (
      <SearchableSelect
        options={view.selectOptions}
        value={view.selectValue}
        onValueChange={view.choose}
        placeholder={view.copy.choose}
        searchPlaceholder={view.copy.search}
        emptyLabel={view.copy.noOptions}
        ariaLabel={definition.label}
      />
    );
  }
  return (
    <div role="group" aria-label={definition.label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <OptionChip key={option.code} label={option.label} selected={view.current === option.code} onToggle={() => view.choose(option.code)} />
      ))}
    </div>
  );
};
