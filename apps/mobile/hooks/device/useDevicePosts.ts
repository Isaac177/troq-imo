import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useCities } from '@/hooks/cities/useCities';
import { useDevice } from '@/hooks/device/useDevice';
import { devicePostsPageSize, loadDevicePosts } from '@/services/device/devicePosts.api';
import type { DevicePostSource } from '@/types/device/device';
import type { ListingDetail } from '@/types/post/post';
import { toSavedCard } from '@/utils/favorites/savedCards';

export const useDevicePosts = (source: DevicePostSource) => {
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
    const first = await loadDevicePosts(client, deviceId, 1, language, source);
    setPosts(first.posts);
    setTotal(first.total);
    setPage(1);
    setFailed(false);
  }, [client, deviceId, language, source]);

  useEffect(() => {
    if (!deviceId) return;
    let active = true;
    setLoading(true);
    setFailed(false);
    void loadDevicePosts(client, deviceId, 1, language, source)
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
  }, [client, deviceId, language, source, reloadKey]);

  const loadMore = useCallback(() => {
    if (!deviceId || loading || loadingMore || failed || page * devicePostsPageSize >= total) return;
    setLoadingMore(true);
    void loadDevicePosts(client, deviceId, page + 1, language, source)
      .then((next) => {
        setPosts((current) => [...current, ...next.posts]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, deviceId, failed, language, source, loading, loadingMore, page, total]);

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
      title: source === 'views' ? t('recent.title') : t('tabs.saved'),
      empty: source === 'views' ? t('recent.empty') : t('favorites.empty'),
      emptyIcon: source === 'views' ? 'Clock' : 'Heart',
      error: tPosts('error'),
      retry: tCommon('retry'),
      noPhoto: tShell('noPhoto'),
    },
  };
};

export type DevicePostsView = ReturnType<typeof useDevicePosts>;
