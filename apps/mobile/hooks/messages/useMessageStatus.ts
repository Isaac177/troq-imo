import { useNativeTheme } from '@mungini/ui-native';

export const useMessageStatus = (status: 'sent' | 'read' | null, mine: boolean) => {
  const colors = useNativeTheme();
  const base = mine ? colors.primaryForeground : colors.mutedForeground;
  const iconColor = status === 'read' ? (mine ? '#7CF2B5' : colors.primary) : base;

  return { iconColor };
};
