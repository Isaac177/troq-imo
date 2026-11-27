import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { ChipOption } from '@/types/ui/options';

type Props = {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  accessibilityLabel: string;
};

export default function ChipRow({ options, value, onChange, accessibilityLabel }: Props) {
  const colors = useThemeColors();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: selected ? colors.primary : colors.muted },
              pressed ? styles.pressed : null,
            ]}
          >
            <Text style={[styles.label, { color: selected ? colors.primaryForeground : colors.mutedForeground }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.75,
  },
});
