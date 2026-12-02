import { View } from 'react-native';
import { FieldFrame } from './FieldFrame';
import { OptionChip } from './OptionChip';
import type { MultiChoiceFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useMultiChoiceField } from './useMultiChoiceField';

export const MultiChoiceAttributeField = ({ definition, value, onChange, options, error, disabled }: MultiChoiceFieldProps) => {
  const view = useMultiChoiceField({ value, onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <View accessibilityLabel={definition.label} style={fieldStyles.wrap}>
        {options.map((option) => (
          <OptionChip key={option.code} label={option.label} selected={view.isSelected(option.code)} onToggle={() => view.toggle(option.code)} disabled={disabled} />
        ))}
      </View>
    </FieldFrame>
  );
};
