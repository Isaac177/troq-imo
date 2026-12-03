import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import { listAssistantTasks } from '@/services/host/assistant.api';
import { hostTimeZone } from '@/utils/host/zone';
import type { AssistantTask } from '@/types/host/assistant';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';

const pageSize = 8;
const running = ['QUEUED', 'WORKING', 'NEEDS_INFORMATION'];

export const useAssistantHistory = () => {
  const { client } = useSession();
  const assistant = useAssistantCopy();
  const [items, setItems] = useState<AssistantTask[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(
    async (page: number) => {
      setLoading(true);
      try {
        const result = await listAssistantTasks(client, page, pageSize);
        if (!result.data) {
          setError(true);
          return;
        }
        setError(false);
        setTotal(result.data.total);
        setItems((current) => (page === 1 ? result.data!.items : [...current, ...result.data!.items]));
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    },
    [client],
  );

  useEffect(() => {
    void load(1);
  }, [load]);

  const page = Math.ceil(items.length / pageSize);

  return {
    items: items.map((item) => ({
      id: item.id,
      title: item.request,
      status: assistant.status(item.status),
      busy: running.includes(item.status),
      failed: item.status === 'FAILED',
      updated: formatDateTime(item.updatedAt, hostTimeZone),
    })),
    loading,
    error,
    canMore: items.length < total && !loading,
    more: () => void load(page + 1),
    reload: () => load(1),
    labels: { title: assistant.copy('recentChats'), empty: assistant.copy('emptyHistory'), error: assistant.copy('error'), more: assistant.copy('next'), refresh: assistant.copy('refresh') },
  };
};

export type AssistantHistoryView = ReturnType<typeof useAssistantHistory>;
