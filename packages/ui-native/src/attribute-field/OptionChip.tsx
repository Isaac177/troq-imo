import { Pressable, StyleSheet, Text } from 'react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { fieldStyles } from './fieldStyles';

type OptionChipProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

export const OptionChip = ({ label, selected, onToggle, disabled }: OptionChipProps) => {
  const colors = useNativeTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: disabled === true }}
      disabled={disabled}
      onPress={onToggle}
      style={({ pressed }) => [styles.chip, { backgroundColor: selected ? colors.primary : colors.muted }, pressed ? fieldStyles.pressed : null, disabled ? fieldStyles.disabled : null]}
    >
      <Text numberOfLines={1} style={[styles.label, { color: selected ? colors.primaryForeground : colors.mutedForeground }]}>
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: { minHeight: 32, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '500' },
});
