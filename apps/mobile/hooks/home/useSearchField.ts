import { useNativeTheme } from '@mungini/ui-native';

export const useSearchField = () => {
  const colors = useNativeTheme();
  return { iconColor: colors.mutedForeground, placeholderColor: colors.mutedForeground, onPrimary: colors.primaryForeground };
};
