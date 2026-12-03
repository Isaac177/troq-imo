import { useNativeTheme } from '@mungini/ui-native';

export const useHomeMessage = () => {
  const colors = useNativeTheme();
  return { iconColor: colors.mutedForeground };
};
