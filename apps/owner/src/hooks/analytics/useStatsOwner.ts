import { useEffect, useMemo, useState } from 'react';
import type { AnalyticsLoaders, AnalyticsScope } from '@mungini/analytics';
import { useSession } from '@mungini/session';
import { ownerApi } from '@/services/owner/owner.api';

export const useStatsOwner = () => {
  const { session, client } = useSession();
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');

  useEffect(() => {
    if (!owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  const scope: AnalyticsScope = { kind: 'owner', ownerId };
  const loaders: AnalyticsLoaders = useMemo(() => ({
    properties: async (id) => {
      const result = await ownerApi(client).properties(id, 1, 100, '');
      return (result.data?.items ?? []).map((item) => ({ id: item.id, nameEn: item.nameEn, nameFr: item.nameFr }));
    },
  }), [client]);
  return {
    scope,
    loaders,
    ownerId,
    setOwnerId,
    hasOwner: owners.length > 0,
    ownerOptions: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    multiple: owners.length > 1,
  };
};
