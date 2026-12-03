import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCities } from '@/hooks/cities/useCities';
import { useDevice } from '@/hooks/device/useDevice';
import { loadSavedPage, savedPageSize } from '@/services/favorites/saved.api';
import type { ListingDetail } from '@/types/post/post';
import { toSavedCard } from '@/utils/favorites/savedCards';

export const useSavedScreen = () => {
  const { client, city } = useSession();
  const { deviceId } = useDevice();
  const { t, i18n } = useTranslation('mobile');
  const { t: tShell } = useTranslation('guestShell');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tCommon } = useTranslation('common');
  const { cities } = useCities(client);
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [posts, setPosts] = useState<ListingDetail[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(async () => {
    if (!deviceId) return;
    const first = await loadSavedPage(client, deviceId, 1, language);
    setPosts(first.posts);
    setTotal(first.total);
    setPage(1);
    setFailed(false);
  }, [client, deviceId, language]);

  useEffect(() => {
    if (!deviceId) return;
    let active = true;
    setLoading(true);
    setFailed(false);
    void loadSavedPage(client, deviceId, 1, language)
      .then((first) => {
        if (!active) return;
        setPosts(first.posts);
        setTotal(first.total);
        setPage(1);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, deviceId, language, reloadKey]);

  const loadMore = useCallback(() => {
    if (!deviceId || loading || loadingMore || failed || page * savedPageSize >= total) return;
    setLoadingMore(true);
    void loadSavedPage(client, deviceId, page + 1, language)
      .then((next) => {
        setPosts((current) => [...current, ...next.posts]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, deviceId, failed, language, loading, loadingMore, page, total]);

  const timeZone = cities.find((item) => item.code === city)?.timezone;
  const copy = useMemo(() => ({ perMonth: tPosts('perMonth'), priceOnRequest: tPosts('priceOnRequest') }), [tPosts]);
  const cards = useMemo(() => posts.map((post) => toSavedCard(post, language, timeZone, copy)), [posts, language, timeZone, copy]);
  const state = failed ? 'error' : loading || !deviceId ? 'loading' : cards.length === 0 ? 'empty' : 'ready';

  return {
    state,
    cards,
    loadingMore,
    loadMore,
    refresh,
    retry: () => setReloadKey((value) => value + 1),
    labels: {
      title: t('tabs.saved'),
      empty: t('favorites.empty'),
      error: tPosts('error'),
      retry: tCommon('retry'),
      noPhoto: tShell('noPhoto'),
    },
  };
};

export type SavedScreenView = ReturnType<typeof useSavedScreen>;
