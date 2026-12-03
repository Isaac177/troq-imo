import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { listDrafts } from '@/services/host/posts.api';
import type { HostPost } from '@/types/host/posts';

const pageSize = 15;

export const useDrafts = () => {
  const { client } = useSession();
  const { t } = useTranslation('mobileHost');
  const { t: tCommon } = useTranslation('common');
  const [items, setItems] = useState<HostPost[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let live = true;
    setFailed(false);
    void listDrafts(client, 1, pageSize).then((result) => {
      if (!live) return;
      if (result.data) {
        setItems(result.data.items);
        setTotal(result.data.total);
        setPage(1);
      } else setFailed(true);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [client, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    void listDrafts(client, page + 1, pageSize).then((result) => {
      if (result.data) {
        const next = result.data;
        setItems((current) => [...current, ...next.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setPage(next.page);
        setTotal(next.total);
      }
      setLoadingMore(false);
    });
  }, [client, items.length, total, loading, loadingMore, page]);

  return {
    state: loading ? ('loading' as const) : failed ? ('error' as const) : items.length === 0 ? ('empty' as const) : ('ready' as const),
    items,
    loadingMore,
    loadMore,
    retry: () => setReloadKey((value) => value + 1),
    labels: { title: t('drafts.title'), empty: t('drafts.empty'), continue: t('drafts.continue'), error: t('posts.loadError'), retry: tCommon('retry'), back: tCommon('back') },
  };
};
