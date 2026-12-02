import { Switch, Text, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { fieldStyles } from './fieldStyles';

export const BooleanAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<boolean>) => {
  const colors = useNativeTheme();
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} hideLabel>
      <View style={[fieldStyles.row, { minHeight: 36 }]}>
        <Switch accessibilityLabel={definition.label} value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: colors.primary, false: colors.border }} />
        <Text style={{ flex: 1, fontSize: 12, color: colors.foreground }}>{definition.label}</Text>
      </View>
    </FieldFrame>
  );
};
