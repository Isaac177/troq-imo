import { View } from 'react-native';
import { AmountTextInput } from './AmountTextInput';
import { FieldFrame } from './FieldFrame';
import type { RangeFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';
import { useRangeField } from './useRangeField';

export const RangeAttributeField = ({ definition, value, onChange, error, disabled }: RangeFieldProps) => {
  const view = useRangeField({ definition, value, onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <View style={fieldStyles.row}>
        <View style={fieldStyles.grow}>
          <AmountTextInput raw={view.min} onRaw={view.setMin} unit={view.unit} placeholder={view.copy.from} accessibilityLabel={`${definition.label} ${view.copy.from}`} disabled={disabled} invalid={error !== undefined} />
        </View>
        <View style={fieldStyles.grow}>
          <AmountTextInput raw={view.max} onRaw={view.setMax} unit={view.unit} placeholder={view.copy.to} accessibilityLabel={`${definition.label} ${view.copy.to}`} disabled={disabled} invalid={error !== undefined} />
        </View>
      </View>
    </FieldFrame>
  );
};
