import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { formatDateTime } from '@mungini/utils';
import type { StatusTone } from '@mungini/theme/tones';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { forgetAssistantTask, listAssistantTasks } from '@/services/assistant/assistant.api';
import { listCities } from '@/services/properties/properties.api';
import type { AssistantTask } from '@/types/assistant/assistant';

const PAGE_SIZE = 8;
const TONES: Record<string, StatusTone> = { COMPLETED: 'success', READY_FOR_REVIEW: 'success', NEEDS_INFORMATION: 'warning', WORKING: 'warning', QUEUED: 'muted', CANCELLED: 'muted', FAILED: 'danger' };

export const useAssistantHistory = () => {
  const labels = useAssistantLabels();
  const t = labels.translate;
  const navigate = useNavigate();
  const { client, city } = useSession();
  const [items, setItems] = useState<AssistantTask[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [forgetTarget, setForgetTarget] = useState<AssistantTask | null>(null);
  const [forgetBusy, setForgetBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listAssistantTasks(client, '', page, PAGE_SIZE);
      if (result.error || !result.data) {
        setError(labels.error(result.error));
        return;
      }
      setError(null);
      setItems(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError(labels.error(null));
    } finally {
      setLoading(false);
    }
  }, [client, page, city]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmForget = async () => {
    if (!forgetTarget) return;
    setForgetBusy(true);
    try {
      const result = await forgetAssistantTask(client, forgetTarget.id);
      if (result.error) setError(labels.error(result.error));
      else {
        setForgetTarget(null);
        await load();
      }
    } catch {
      setError(labels.error(null));
    } finally {
      setForgetBusy(false);
    }
  };

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return {
    items: items.map((item) => ({
      id: item.id,
      title: item.request || t('forgetAction'),
      status: labels.status(item.status),
      tone: TONES[item.status] ?? ('muted' as StatusTone),
      updated: formatDateTime(item.updatedAt, timezone),
      busy: item.status === 'QUEUED' || item.status === 'WORKING' || item.status === 'NEEDS_INFORMATION',
      task: item,
    })),
    total, page, pages, loading, error, refresh: load,
    canPrevious: page > 1, canNext: page < pages,
    previous: () => setPage((value) => Math.max(1, value - 1)),
    next: () => setPage((value) => Math.min(pages, value + 1)),
    open: (id: string) => navigate(`/assistant/tasks/${encodeURIComponent(id)}`),
    askForget: (task: AssistantTask) => setForgetTarget(task),
    cancelForget: () => setForgetTarget(null),
    forgetOpen: forgetTarget !== null, forgetBusy, confirmForget,
    labels: { title: t('allChats'), recent: t('recentChats'), seeAll: t('seeAllChats'), back: t('backToAssistant'), refresh: t('refresh'), previous: t('previous'), next: t('next'), empty: t('emptyHistory'), forget: t('forgetAction'), forgetTitle: t('forgetTitle'), forgetBody: t('forgetBody'), forgetConfirm: t('forgetConfirm') },
  };
};

export type AssistantHistoryView = ReturnType<typeof useAssistantHistory>;
