import { FieldFrame } from './FieldFrame';
import { PickerField } from './PickerField';
import type { DependentChoiceFieldProps } from './attributeFieldTypes';
import { useChoiceField } from './useChoiceField';

export const DependentChoiceAttributeField = ({ definition, value, onChange, options, selectedLabel, search, onSearchChange, loading, parentLabel, parentSelected, error, disabled }: DependentChoiceFieldProps) => {
  const view = useChoiceField({ options, value, clearable: definition.required === 'NEVER', onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <PickerField
        options={view.pickerOptions}
        value={view.current}
        onChange={view.select}
        placeholder={parentSelected ? view.copy.choose : view.copy.chooseFirst(parentLabel)}
        accessibilityLabel={definition.label}
        selectedLabel={selectedLabel}
        search={search}
        onSearchChange={onSearchChange}
        loading={loading}
        disabled={disabled || !parentSelected}
        invalid={error !== undefined}
      />
    </FieldFrame>
  );
};
