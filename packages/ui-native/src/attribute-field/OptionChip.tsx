import { Pressable, StyleSheet, Text } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useNativeTheme } from '../theme/useNativeTheme';
import { fieldStyles } from './fieldStyles';

type OptionChipProps = {
  label: string;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
  icon?: LucideIcon;
};

export const OptionChip = ({ label, selected, onToggle, disabled, icon: Icon }: OptionChipProps) => {
  const colors = useNativeTheme();
  const tone = selected ? colors.primaryForeground : colors.mutedForeground;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: disabled === true }}
      disabled={disabled}
      onPress={onToggle}
      style={({ pressed }) => [styles.chip, { backgroundColor: selected ? colors.primary : colors.muted }, pressed ? fieldStyles.pressed : null, disabled ? fieldStyles.disabled : null]}
    >
      {Icon ? <Icon size={16} color={tone} /> : null}
      <Text numberOfLines={1} style={[styles.label, { color: tone }]}>
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: { minHeight: 32, paddingHorizontal: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  label: { fontSize: 13, fontWeight: '500', flexShrink: 1 },
});
