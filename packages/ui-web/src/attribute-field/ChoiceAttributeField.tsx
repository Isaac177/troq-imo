import { SearchableSelect } from '../form/SearchableSelect';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ChoiceFieldProps } from './attributeFieldTypes';
import { useChoiceField } from './useChoiceField';

export const ChoiceAttributeField = ({ definition, value, onChange, options, selectedLabel, search, onSearchChange, loading, error, disabled, id }: ChoiceFieldProps) => {
  const view = useChoiceField({ options, value, clearable: definition.required === 'NEVER', onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <SearchableSelect
        id={id}
        options={view.selectOptions}
        value={view.current}
        onValueChange={view.select}
        placeholder={view.copy.choose}
        searchPlaceholder={view.copy.search}
        emptyLabel={view.copy.noOptions}
        selectedLabel={selectedLabel}
        search={search}
        onSearchChange={onSearchChange}
        loading={loading}
        ariaLabel={definition.label}
        disabled={disabled}
        invalid={error !== undefined}
      />
    </AttributeFieldFrame>
  );
};
