import { Platform } from 'react-native';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

export const useAppScreen = () => {
  const colors = useThemeColors();

  return {
    backgroundColor: colors.background,
    keyboardBehavior: Platform.OS === 'ios' ? ('padding' as const) : undefined,
  };
};
