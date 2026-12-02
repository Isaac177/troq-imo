import { SearchableSelect } from '../form/SearchableSelect';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { DependentChoiceFieldProps } from './attributeFieldTypes';
import { useChoiceField } from './useChoiceField';

export const DependentChoiceAttributeField = ({ definition, value, onChange, options, selectedLabel, search, onSearchChange, loading, parentLabel, parentSelected, error, disabled, id }: DependentChoiceFieldProps) => {
  const view = useChoiceField({ options, value, clearable: definition.required === 'NEVER', onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <SearchableSelect
        id={id}
        options={view.selectOptions}
        value={view.current}
        onValueChange={view.select}
        placeholder={parentSelected ? view.copy.choose : view.copy.chooseFirst(parentLabel)}
        searchPlaceholder={view.copy.search}
        emptyLabel={view.copy.noOptions}
        selectedLabel={selectedLabel}
        search={search}
        onSearchChange={onSearchChange}
        loading={loading}
        ariaLabel={definition.label}
        disabled={disabled || !parentSelected}
        invalid={error !== undefined}
        className="transition-opacity duration-200 ease-in-out"
      />
    </AttributeFieldFrame>
  );
};
