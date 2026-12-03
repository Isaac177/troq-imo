import { useNativeTheme } from '@mungini/ui-native';

export const useCategoryTile = () => {
  const colors = useNativeTheme();
  return { iconColor: colors.primary };
};
