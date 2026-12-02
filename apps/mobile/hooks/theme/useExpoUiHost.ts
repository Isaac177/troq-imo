import { useColorScheme } from 'react-native';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

export const useExpoUiHost = () => {
  const colorScheme = useColorScheme();
  const colors = useThemeColors();

  return { colorScheme, seedColor: colors.primary };
};
