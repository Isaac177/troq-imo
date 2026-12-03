import { useNativeTheme } from '@mungini/ui-native';

export const useCategoryCard = (selected: boolean) => {
  const colors = useNativeTheme();
  return {
    iconColor: colors.primary,
    cardClass: selected ? 'bg-accent' : 'bg-muted',
  };
};
