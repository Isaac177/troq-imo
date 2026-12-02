import { View } from 'react-native';
import { OptionChip } from './OptionChip';
import type { FilterFieldProps } from './filterFieldTypes';
import { fieldStyles } from './fieldStyles';

export const MultiFilterField = ({ definition, controls, options = [] }: FilterFieldProps) => {
  const selected = controls.valuesOf(definition.key);
  return (
    <View accessibilityLabel={definition.label} style={fieldStyles.wrap}>
      {options.map((option) => (
        <OptionChip key={option.code} label={option.label} selected={selected.includes(option.code)} onToggle={() => controls.toggle(definition.key, option.code)} />
      ))}
    </View>
  );
};
