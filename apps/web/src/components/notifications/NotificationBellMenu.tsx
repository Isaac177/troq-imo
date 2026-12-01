'use client';

import { NotificationBell } from '@mungini/ui-web';
import { useNotificationBell } from '@/hooks/notifications/useNotificationBell';

export default function NotificationBellMenu() {
  const bell = useNotificationBell();

  return (
    <NotificationBell
      rows={bell.rows}
      unread={bell.unread}
      loading={bell.loading}
      error={bell.error}
      open={bell.open}
      labels={bell.labels}
      onOpenChange={bell.setOpen}
      onSelect={bell.select}
      onViewAll={bell.viewAll}
      onMarkAll={() => void bell.markAll()}
      onRetry={() => void bell.retry()}
    />
  );
}
