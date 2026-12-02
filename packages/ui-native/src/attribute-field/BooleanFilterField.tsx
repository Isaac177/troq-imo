import { Switch, Text, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import type { FilterFieldProps } from './filterFieldTypes';
import { fieldStyles } from './fieldStyles';

export const BooleanFilterField = ({ definition, controls }: FilterFieldProps) => {
  const colors = useNativeTheme();
  return (
    <View style={[fieldStyles.row, { minHeight: 36 }]}>
      <Switch accessibilityLabel={definition.label} value={controls.valueOf(definition.key) === 'true'} onValueChange={(checked) => controls.setBoolean(definition.key, checked)} trackColor={{ true: colors.primary, false: colors.border }} />
      <Text style={{ flex: 1, fontSize: 12, color: colors.foreground }}>{definition.label}</Text>
    </View>
  );
};
