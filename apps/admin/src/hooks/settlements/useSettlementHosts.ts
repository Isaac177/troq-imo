import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { settlementDenied } from '@/hooks/settlements/settlementMessages';
import { listAdminHosts } from '@/services/settlements/settlements.api';
import type { AdminHost } from '@/types/settlements/settlements';

export const useSettlementHosts = () => {
  const { client, city } = useSession();
  const [hosts, setHosts] = useState<AdminHost[]>([]);
  const [hostId, setHostId] = useState('');
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setForbidden(false);
    void listAdminHosts(client).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setHosts([]);
        setForbidden(settlementDenied(result.error));
        return;
      }
      const items = result.data.items;
      setHosts(items);
      setHostId((current) => (items.some((host) => host.id === current) ? current : items[0]?.id ?? ''));
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setHosts([]);
    });
    return () => {
      active = false;
    };
  }, [client, city]);

  return {
    hosts,
    hostId,
    setHostId,
    loading,
    forbidden,
    empty: !loading && hosts.length === 0,
    options: hosts.map((host) => ({ value: host.id, label: host.displayName })),
    hostName: hosts.find((host) => host.id === hostId)?.displayName ?? '',
  };
};

export type SettlementHosts = ReturnType<typeof useSettlementHosts>;
