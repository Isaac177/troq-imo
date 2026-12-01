import type { SectionCount } from '@mungini/hooks';
import type { SessionClient } from '@mungini/session';

export const loadSectionCounts = async (client: SessionClient): Promise<SectionCount[]> => {
  const { data } = await client.api.GET('/api/admin/notifications/unread-count');
  if (!data) throw new Error('NOTIFICATIONS_FAILED');
  return data.data.bySection;
};
