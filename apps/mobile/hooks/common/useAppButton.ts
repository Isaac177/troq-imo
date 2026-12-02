import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export type AppButtonVariant = 'primary' | 'outline' | 'ghost';

const expoVariantFor = {
  primary: 'filled',
  outline: 'outlined',
  ghost: 'text',
} as const;

type Options = {
  variant: AppButtonVariant;
  disabled: boolean;
  busy: boolean;
};

export const useAppButton = ({ variant, disabled, busy }: Options) => {
  const colors = useThemeColors();
  const filled = variant === 'primary';

  return {
    inactive: disabled || busy,
    expoVariant: expoVariantFor[variant],
    style: {
      height: 36,
      paddingHorizontal: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: variant === 'outline' ? colors.border : 'transparent',
      backgroundColor: filled ? colors.primary : 'transparent',
    },
    textStyle: {
      color: filled ? colors.primaryForeground : colors.foreground,
      fontSize: 12,
      fontFamily: plusJakartaSans['500'],
    },
  };
};
