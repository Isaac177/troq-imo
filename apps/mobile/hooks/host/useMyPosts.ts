import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatNumber } from '@mungini/utils';
import { useHostLabels } from '@/hooks/host/useHostLabels';
import { getQuota } from '@/services/host/plans.api';
import { listPosts } from '@/services/host/posts.api';
import type { HostQuota } from '@/types/host/plans';
import type { HostPost } from '@/types/host/posts';
import { statusFilters } from '@/utils/host/postActions';

const pageSize = 15;

export const useMyPosts = (ownerId: string) => {
  const { client } = useSession();
  const { t, i18n } = useTranslation('mobileHost');
  const { t: tCommon } = useTranslation('common');
  const labels = useHostLabels();
  const [items, setItems] = useState<HostPost[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [quota, setQuota] = useState<HostQuota | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let live = true;
    setFailed(false);
    void Promise.all([listPosts(client, ownerId, { page: 1, pageSize, status, q: debounced }), getQuota(client, ownerId)]).then(([result, quotaResult]) => {
      if (!live) return;
      if (result.error || !result.data) setFailed(true);
      else {
        setItems(result.data.items);
        setTotal(result.data.total);
        setPage(1);
      }
      setQuota(quotaResult.data);
      setLoading(false);
      setRefreshing(false);
    });
    return () => {
      live = false;
    };
  }, [client, ownerId, status, debounced, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    void listPosts(client, ownerId, { page: page + 1, pageSize, status, q: debounced }).then((result) => {
      if (result.data) {
        const next = result.data;
        setItems((current) => [...current, ...next.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setPage(next.page);
        setTotal(next.total);
      }
      setLoadingMore(false);
    });
  }, [client, ownerId, status, debounced, page, items.length, total, loading, loadingMore]);

  const quotaLine = useMemo(() => {
    if (!quota) return '';
    return quota.limit > 0
      ? t('posts.quota', { used: formatNumber(quota.used, i18n.language), limit: formatNumber(quota.limit, i18n.language) })
      : t('posts.unlimited', { used: formatNumber(quota.used, i18n.language) });
  }, [quota, t, i18n.language]);

  return {
    state: loading ? ('loading' as const) : failed ? ('error' as const) : items.length === 0 ? ('empty' as const) : ('ready' as const),
    items,
    total,
    loadingMore,
    refreshing,
    loadMore,
    refresh: () => {
      setRefreshing(true);
      setReloadKey((value) => value + 1);
    },
    reload: () => setReloadKey((value) => value + 1),
    patch: (post: HostPost) => setItems((current) => current.map((item) => (item.id === post.id ? { ...item, ...post } : item))),
    status,
    setStatus: (value: string) => {
      setLoading(true);
      setStatus(value);
    },
    query,
    setQuery,
    filters: [{ value: '', label: t('posts.all') }, ...statusFilters.map((code) => ({ value: code, label: labels.status(code) }))],
    quotaLine,
    labels: {
      title: t('posts.title'),
      search: t('posts.search'),
      create: t('posts.create'),
      edit: t('actions.edit'),
      empty: debounced || status ? t('posts.emptyFiltered') : t('posts.empty'),
      error: t('posts.loadError'),
      back: tCommon('back'),
      retry: tCommon('retry'),
    },
  };
};

export type MyPostsView = ReturnType<typeof useMyPosts>;
