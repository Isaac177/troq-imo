import { useNativeTheme } from '@mungini/ui-native';
import type { HomeCard } from '@/types/home/home';

export const useHomeList = () => {
  const colors = useNativeTheme();

  return {
    spinnerColor: colors.primary,
    keyExtractor: (item: HomeCard) => item.id,
  };
};
