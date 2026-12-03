import { useNativeTheme } from '@mungini/ui-native';

export const useCityButton = () => {
  const colors = useNativeTheme();
  return { accent: colors.primary, muted: colors.mutedForeground };
};
