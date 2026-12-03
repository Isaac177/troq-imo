import { useNativeTheme } from '@mungini/ui-native';

export const useSellerHeader = () => {
  const colors = useNativeTheme();
  return { iconColor: colors.foreground, verifiedColor: colors.primary };
};
