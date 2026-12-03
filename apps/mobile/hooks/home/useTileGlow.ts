import { useNativeTheme } from '@mungini/ui-native';

export const useTileGlow = () => {
  const colors = useNativeTheme();
  return { color: colors.primary };
};
