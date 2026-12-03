import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatDay, formatNumber } from '@mungini/utils';
import { useCities } from '@/hooks/cities/useCities';
import { useSellerFollow } from '@/hooks/sellers/useSellerFollow';
import { getSellerProfile, listSellerListings, sellerPageSize } from '@/services/sellers/sellers.api';
import type { ListingCard } from '@/types/home/home';
import type { SellerProfile } from '@/types/sellers/sellers';
import { toHomeCards } from '@/utils/home/cards';

const defaultTimeZone = 'Africa/Lubumbashi';

export const useSellerScreen = (sellerId: string, onClose: () => void) => {
  const { client, city } = useSession();
  const { t, i18n } = useTranslation('guestSeller');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tShell } = useTranslation('guestShell');
  const { t: tCommon } = useTranslation('common');
  const { cities } = useCities(client);
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [items, setItems] = useState<ListingCard[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const follow = useSellerFollow(sellerId, profile?.followers ?? null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setFailed(false);
    setProfile(null);
    setItems([]);
    void Promise.all([getSellerProfile(client, sellerId), listSellerListings(client, sellerId, 1, language)])
      .then(([seller, listings]) => {
        if (!active) return;
        setProfile(seller);
        setItems(listings.items);
        setTotal(listings.total);
        setPage(1);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [client, sellerId, language, reloadKey]);

  const loadMore = useCallback(() => {
    if (!profile || loadingMore || page * sellerPageSize >= total) return;
    setLoadingMore(true);
    void listSellerListings(client, sellerId, page + 1, language)
      .then((next) => {
        setItems((current) => [...current, ...next.items]);
        setTotal(next.total);
        setPage(next.page);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [client, language, loadingMore, page, profile, sellerId, total]);

  const timeZone = cities.find((item) => item.code === city)?.timezone ?? defaultTimeZone;
  const copy = useMemo(() => ({ perMonth: tPosts('perMonth'), priceOnRequest: tPosts('priceOnRequest') }), [tPosts]);
  const cards = useMemo(() => toHomeCards(items, language, timeZone, copy), [items, language, timeZone, copy]);

  return {
    state: failed ? ('error' as const) : profile ? ('ready' as const) : ('loading' as const),
    profile,
    cards,
    follow,
    loadingMore,
    loadMore,
    retry: () => setReloadKey((value) => value + 1),
    header: profile
      ? {
          name: profile.displayName,
          kind: t(`kinds.${profile.kind}`),
          verified: profile.verified,
          since: formatDay(profile.memberSince, timeZone),
          live: formatNumber(profile.liveOffers, language),
          followers: formatNumber(follow.followers ?? profile.followers, language),
          logoUrl: profile.logoUrl ?? null,
          business: profile.kind === 'BUSINESS',
        }
      : null,
    labels: {
      back: tCommon('back'),
      retry: tCommon('retry'),
      error: t('notFound'),
      verified: t('verified'),
      memberSince: t('memberSince'),
      liveOffers: t('liveOffers'),
      followers: t('followers'),
      postsTitle: profile ? t('postsTitle', { name: profile.displayName }) : '',
      noPhoto: tShell('noPhoto'),
      empty: tShell('emptyHome'),
    },
  };
};

export type SellerScreenView = ReturnType<typeof useSellerScreen>;
