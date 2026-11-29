import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { settlementDenied } from '@/hooks/settlements/settlementMessages';
import { listAdminOwners } from '@/services/settlements/settlements.api';
import type { AdminOwner } from '@/types/settlements/settlements';

export const useSettlementOwners = () => {
  const { client, city } = useSession();
  const [owners, setOwners] = useState<AdminOwner[]>([]);
  const [ownerId, setOwnerId] = useState('');
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setForbidden(false);
    void listAdminOwners(client).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setOwners([]);
        setForbidden(settlementDenied(result.error));
        return;
      }
      const items = result.data.items;
      setOwners(items);
      setOwnerId((current) => (items.some((owner) => owner.id === current) ? current : items[0]?.id ?? ''));
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setOwners([]);
    });
    return () => {
      active = false;
    };
  }, [client, city]);

  return {
    owners,
    ownerId,
    setOwnerId,
    loading,
    forbidden,
    empty: !loading && owners.length === 0,
    options: owners.map((owner) => ({ value: owner.id, label: owner.displayName })),
    ownerName: owners.find((owner) => owner.id === ownerId)?.displayName ?? '',
  };
};

export type SettlementOwners = ReturnType<typeof useSettlementOwners>;
