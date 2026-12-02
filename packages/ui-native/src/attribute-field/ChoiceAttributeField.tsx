import { FieldFrame } from './FieldFrame';
import { PickerField } from './PickerField';
import type { ChoiceFieldProps } from './attributeFieldTypes';
import { useChoiceField } from './useChoiceField';

export const ChoiceAttributeField = ({ definition, value, onChange, options, selectedLabel, search, onSearchChange, loading, error, disabled }: ChoiceFieldProps) => {
  const view = useChoiceField({ options, value, clearable: definition.required === 'NEVER', onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <PickerField
        options={view.pickerOptions}
        value={view.current}
        onChange={view.select}
        placeholder={view.copy.choose}
        accessibilityLabel={definition.label}
        selectedLabel={selectedLabel}
        search={search}
        onSearchChange={onSearchChange}
        loading={loading}
        disabled={disabled}
        invalid={error !== undefined}
      />
    </FieldFrame>
  );
};
