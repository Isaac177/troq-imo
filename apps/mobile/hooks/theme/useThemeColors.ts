import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ThemeColors } from '@/theme/colors';

export const useThemeColors = (): ThemeColors => {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkColors : lightColors;
};
