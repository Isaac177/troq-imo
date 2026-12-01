import { CheckCheck } from 'lucide-react';
import { useSession } from '@mungini/session';
import { useBulk } from '@/hooks/bulk/useBulk';
import { useBulkLabels } from '@/hooks/bulk/useBulkLabels';
import { markNotificationRead } from '@/services/notifications/notifications.api';
import type { AdminNotificationsView } from '@/hooks/notifications/useAdminNotifications';
import type { BulkSetup } from '@/types/bulk/bulk';

type Row = AdminNotificationsView['rows'][number];

export const useNotificationsBulk = (view: AdminNotificationsView) => {
  const { client } = useSession();
  const labels = useBulkLabels();
  const setup: BulkSetup<Row> = {
    noun: labels.noun('notifications'),
    errorText: view.errorText,
    actions: [{ key: 'read', verb: labels.verb('markRead'), icon: CheckCheck, tone: 'positive', fields: {}, run: async (row) => (row.read ? null : (await markNotificationRead(client, row.id)).error) }],
  };
  return useBulk({ rows: view.rows, getId: (row) => row.id, enabled: true, resetKey: view.filter, setup, reload: view.reload });
};
