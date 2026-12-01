import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listFollowing } from '@/services/account/account.api';
import { setFollow } from '@/services/sellers/follow.api';
import { postDay } from '@/utils/posts/dates';
import { postSlug } from '@/utils/posts/slug';
import { segmentFromCity } from '@/utils/posts/city';
import type { FollowedSeller } from '@/types/account/account';

type Copy = (key: string) => string;

const PAGE_SIZE = 10;

export const useFollowing = (refreshAccount: () => Promise<void>) => {
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestAccount') as unknown as Copy;
  const seller = i18n.getFixedT(i18n.language, 'guestSeller') as unknown as Copy;
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<FollowedSeller[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setLoading(true);
    setError(false);
    void listFollowing(client, page, PAGE_SIZE)
      .then((result) => {
        if (!live) return;
        if (result.items.length === 0 && result.total > 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setItems(result.items);
        setTotal(result.total);
      })
      .catch(() => {
        if (live) setError(true);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [client, page, reload]);

  const unfollow = useCallback(
    async (ownerId: string) => {
      setBusyId(ownerId);
      try {
        await setFollow(client, ownerId, false);
        toast({ title: t('following.unfollowed'), tone: 'success' });
        setReload((value) => value + 1);
        await refreshAccount();
      } finally {
        setBusyId(null);
      }
    },
    [client, refreshAccount, t],
  );

  return {
    page,
    setPage,
    pageSize: PAGE_SIZE,
    total,
    loading,
    error,
    busyId,
    retry: () => setReload((value) => value + 1),
    unfollow,
    rows: items.map((item) => ({
      id: item.id,
      name: item.displayName,
      href: `/${segmentFromCity(item.city)}/sellers/${postSlug(item.displayName, item.id)}`,
      kind: seller(`kinds.${item.kind}`),
      business: item.kind === 'BUSINESS',
      verified: item.verified,
      since: postDay(item.memberSince, item.city),
      live: item.liveOffers,
      followers: item.followers,
    })),
    labels: {
      title: t('following.title'),
      hint: t('following.hint'),
      empty: t('following.empty'),
      posts: t('following.posts'),
      followers: t('following.followers'),
      unfollow: t('following.unfollow'),
      error: t('following.error'),
      retry: t('following.retry'),
      verified: seller('verified'),
      since: seller('memberSince'),
    },
  };
};
