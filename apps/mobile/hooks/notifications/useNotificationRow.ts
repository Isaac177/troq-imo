import { useNativeTheme } from '@mungini/ui-native';
import type { NotificationRowModel } from '@/types/notifications/notifications';

export const useNotificationRow = (row: NotificationRowModel) => {
  const colors = useNativeTheme();
  const iconColor = row.tone === 'destructive' ? colors.destructive : row.tone === 'primary' && !row.read ? colors.primary : colors.mutedForeground;

  return { iconColor };
};
