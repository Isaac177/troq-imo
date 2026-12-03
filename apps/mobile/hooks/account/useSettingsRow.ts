import { useNativeTheme } from '@mungini/ui-native';

export const useSettingsRow = () => {
  const colors = useNativeTheme();
  return { iconColor: colors.mutedForeground, chevronColor: colors.mutedForeground };
};
