import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { ChipOption } from '@/types/ui/options';
import { plusJakartaSans } from '@/theme/typography';

type Options = {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
};

export const useChipRow = ({ options, value, onChange }: Options) => {
  const colors = useThemeColors();

  const chips = options.map((option) => {
    const selected = option.value === value;

    return {
      key: option.value,
      label: option.label,
      style: {
        height: 36,
        paddingHorizontal: 14,
        borderRadius: 18,
        backgroundColor: selected ? colors.primary : colors.muted,
      },
      textStyle: {
        color: selected ? colors.primaryForeground : colors.mutedForeground,
        fontSize: 12,
        fontFamily: plusJakartaSans['500'],
      },
      onPress: () => onChange(option.value),
    };
  });

  return { chips };
};
