import { useMemo } from 'react';
import type { AnalyticsLoaders, AnalyticsScope } from '@mungini/analytics';
import { useSession } from '@mungini/session';
import { listOwnerChoices, listPropertyChoices } from '@/services/stats/stats.api';

export const useAdminStats = () => {
  const { client } = useSession();
  const scope: AnalyticsScope = { kind: 'platform' };
  const loaders: AnalyticsLoaders = useMemo(() => ({
    owners: () => listOwnerChoices(client),
    properties: (ownerId) => listPropertyChoices(client, ownerId),
  }), [client]);
  return { scope, loaders };
};
