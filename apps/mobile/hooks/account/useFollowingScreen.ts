import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { formatNumber } from '@mungini/utils';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { listFollowing } from '@/services/account/following.api';
import { setFollow } from '@/services/sellers/sellers.api';
import type { FollowedSeller } from '@/types/account/sections';

export const useFollowingScreen = () => {
  const { client } = useSession();
  const { t: tCommon } = useTranslation('common');
  const { i18n } = useTranslation();
  const t = useNamespaceCopy('guestAccount');
  const seller = useNamespaceCopy('guestSeller');
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [items, setItems] = useState<FollowedSeller[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setFailed(false);
    void listFollowing(client, 1)
      .then((result) => {
        if (!live) return;
        setItems(result.items);
        setTotal(result.total);
        setPage(1);
      })
      .catch(() => {
        if (live) setFailed(true);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [client, reloadKey]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    void listFollowing(client, page + 1)
      .then((result) => {
        setItems((current) => [...current, ...result.items.filter((item) => !current.some((known) => known.id === item.id))]);
        setTotal(result.total);
        setPage(result.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, items.length, loading, loadingMore, page, total]);

  const unfollow = useCallback(
    async (ownerId: string) => {
      setBusyId(ownerId);
      try {
        const state = await setFollow(client, ownerId, false);
        if (!state) throw new Error('FOLLOW_FAILED');
        setItems((current) => current.filter((item) => item.id !== ownerId));
        setTotal((value) => Math.max(0, value - 1));
        void haptic.confirm();
      } catch {
        void haptic.failure();
      } finally {
        setBusyId(null);
      }
    },
    [client],
  );

  const rows = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        name: item.displayName,
        logoUrl: item.logoUrl ?? null,
        kind: seller(`kinds.${item.kind}`),
        business: item.kind === 'BUSINESS',
        verified: item.verified,
        live: formatNumber(item.liveOffers, language),
      })),
    [items, seller, language],
  );

  return {
    state: failed ? ('error' as const) : loading ? ('loading' as const) : rows.length === 0 ? ('empty' as const) : ('ready' as const),
    rows,
    busyId,
    loadingMore,
    loadMore,
    unfollow: (id: string) => void unfollow(id),
    retry: () => setReloadKey((value) => value + 1),
    labels: {
      title: t('following.title'),
      hint: t('following.hint'),
      empty: t('following.empty'),
      posts: t('following.posts'),
      unfollow: t('following.unfollow'),
      error: t('following.error'),
      retry: t('following.retry'),
      verified: seller('verified'),
      back: tCommon('back'),
    },
  };
};

export type FollowingScreenView = ReturnType<typeof useFollowingScreen>;
