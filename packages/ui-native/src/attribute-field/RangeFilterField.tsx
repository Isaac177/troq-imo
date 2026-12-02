import { View } from 'react-native';
import { AmountTextInput } from './AmountTextInput';
import type { FilterFieldProps } from './filterFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useRangeFilter } from './useRangeFilter';

export const RangeFilterField = ({ definition, controls }: FilterFieldProps) => {
  const view = useRangeFilter(definition, controls);
  return (
    <View accessibilityLabel={definition.label} style={fieldStyles.row}>
      <View style={fieldStyles.grow}>
        <AmountTextInput raw={view.min} onRaw={view.setMin} unit={view.unit} fractionDigits={view.fractionDigits} placeholder={view.copy.from} accessibilityLabel={`${definition.label} ${view.copy.from}`} />
      </View>
      <View style={fieldStyles.grow}>
        <AmountTextInput raw={view.max} onRaw={view.setMax} unit={view.unit} fractionDigits={view.fractionDigits} placeholder={view.copy.to} accessibilityLabel={`${definition.label} ${view.copy.to}`} />
      </View>
    </View>
  );
};
