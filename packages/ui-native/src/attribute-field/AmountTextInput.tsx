import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { fieldStyles } from './fieldStyles';
import { useGroupedAmount } from './useGroupedAmount';

type AmountTextInputProps = {
  raw: string;
  onRaw: (raw: string) => void;
  fractionDigits?: number;
  unit?: string;
  placeholder?: string;
  accessibilityLabel: string;
  disabled?: boolean;
  invalid?: boolean;
};

export const AmountTextInput = ({ raw, onRaw, fractionDigits = 0, unit, placeholder, accessibilityLabel, disabled, invalid }: AmountTextInputProps) => {
  const colors = useNativeTheme();
  const view = useGroupedAmount({ raw, onRaw, fractionDigits });
  return (
    <View style={[fieldStyles.control, styles.box, { borderColor: invalid ? colors.destructive : colors.border, backgroundColor: colors.background }, disabled ? fieldStyles.disabled : null]}>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        value={view.display}
        onChangeText={view.change}
        keyboardType={view.keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        editable={!disabled}
        style={[styles.input, { color: colors.foreground }]}
      />
      {unit ? <Text style={[styles.unit, { color: colors.mutedForeground }]}>{unit}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 0 },
  input: { flex: 1, fontSize: 12, paddingVertical: 0, textAlign: 'right' },
  unit: { fontSize: 11 },
});
