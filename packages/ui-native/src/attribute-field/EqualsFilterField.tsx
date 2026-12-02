import { View } from 'react-native';
import { OptionChip } from './OptionChip';
import { PickerField } from './PickerField';
import type { FilterFieldProps } from './filterFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useEqualsFilter } from './useEqualsFilter';

export const EqualsFilterField = ({ definition, controls, options = [] }: FilterFieldProps) => {
  const view = useEqualsFilter(definition.key, options, controls);
  if (!view.asChips) {
    return <PickerField options={view.pickerOptions} value={view.pickerValue} onChange={view.choose} placeholder={view.copy.choose} accessibilityLabel={definition.label} />;
  }
  return (
    <View accessibilityLabel={definition.label} style={fieldStyles.wrap}>
      {options.map((option) => (
        <OptionChip key={option.code} label={option.label} selected={view.current === option.code} onToggle={() => view.choose(option.code)} />
      ))}
    </View>
  );
};
