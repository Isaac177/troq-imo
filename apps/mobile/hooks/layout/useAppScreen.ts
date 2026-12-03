import { useThemeColors } from '@/hooks/theme/useThemeColors';

export const useAppScreen = () => {
  const colors = useThemeColors();

  return {
    backgroundColor: colors.background,
    keyboardBehavior: 'padding' as const,
  };
};
