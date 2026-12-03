import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { getQuota } from '@/services/host/plans.api';
import { listPosts } from '@/services/host/posts.api';
import type { HostQuota } from '@/types/host/plans';
import { statusFilters } from '@/utils/host/postActions';

export const useHostOverview = (ownerId: string | null) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('mobileHost');
  const host = useHostLabels();
  const [quota, setQuota] = useState<HostQuota | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (ownerId === null) return;
    let live = true;
    setState('loading');
    void Promise.all([
      getQuota(client, ownerId),
      ...statusFilters.map((status) => listPosts(client, ownerId, { page: 1, pageSize: 1, status })),
    ]).then(([plan, ...lists]) => {
      if (!live) return;
      setQuota(plan.data);
      setCounts(Object.fromEntries(statusFilters.map((status, index) => [status, lists[index]?.data?.total ?? 0])));
      setState(plan.data ? 'ready' : 'error');
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, key]);

  const number = useCallback((value: number) => formatNumber(value, i18n.language), [i18n.language]);

  return {
    state,
    reload: () => setKey((value) => value + 1),
    statuses: statusFilters.map((status) => ({ status, total: counts[status] ?? 0, text: number(counts[status] ?? 0), label: host.status(status) })),
    quota: quota ? { used: number(quota.used), limit: number(quota.limit), ratio: quota.limit > 0 ? Math.min(1, quota.used / quota.limit) : 0, plan: i18n.language === 'fr' ? quota.plan.nameFr : quota.plan.nameEn } : null,
    labels: {
      title: t('module.overviewTitle'),
      quota: t('module.quota'),
      byStatus: t('module.postsByStatus'),
      newPost: t('module.quickNew'),
      drafts: t('module.quickDrafts'),
      error: t('module.loadError'),
      retry: t('module.retry'),
    },
  };
};
