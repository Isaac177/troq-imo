import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDevice } from '@/hooks/device/useDevice';
import { recordDeviceView } from '@/services/device/device.api';
import { useCities } from '@/hooks/cities/useCities';
import { getListingDetail } from '@/services/post/post.api';
import type { ListingDetail } from '@/types/post/post';
import { buildPostView } from '@/utils/post/buildPostView';

export const usePostScreen = (listingId: string, onClose: () => void) => {
  const { client, city } = useSession();
  const { i18n } = useTranslation();
  const { t } = useTranslation('guestPost');
  const { t: tPosts } = useTranslation('guestPosts');
  const { t: tCommon } = useTranslation('common');
  const { t: tSeller } = useTranslation('guestSeller');
  const { cities } = useCities(client);
  const { deviceId } = useDevice();
  const [post, setPost] = useState<ListingDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';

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
    setPost(null);
    void getListingDetail(client, listingId, language)
      .then((detail) => {
        if (active) setPost(detail);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [client, listingId, language, reloadKey]);

  useEffect(() => {
    if (!deviceId) return;
    void recordDeviceView(client, deviceId, listingId).catch(() => undefined);
  }, [client, deviceId, listingId]);

  const timeZone = cities.find((item) => item.code === city)?.timezone;
  const yes = t('yes');
  const perMonth = tPosts('perMonth');
  const priceOnRequest = tPosts('priceOnRequest');

  const view = useMemo(
    () => (post ? buildPostView({ post, language, city, timeZone, copy: { perMonth, priceOnRequest } }, yes) : null),
    [post, language, city, timeZone, perMonth, priceOnRequest, yes],
  );

  return {
    view,
    state: failed ? ('error' as const) : view ? ('ready' as const) : ('loading' as const),
    retry: useCallback(() => setReloadKey((value) => value + 1), []),
    labels: {
      back: tCommon('back'),
      retry: tCommon('retry'),
      error: tPosts('error'),
      noPhotos: t('noPhotos'),
      gallery: t('gallery'),
      close: t('close'),
      photoCounter: (current: number, total: number) => t('photoCounter', { current, total }),
      posted: t('postedOn'),
      validUntil: t('validUntil'),
      recordNumber: t('recordNumber'),
      seller: t('seller'),
      memberSince: t('memberSince'),
      openInMaps: t('openInMaps'),
      description: tPosts('description'),
      details: tPosts('details'),
      amenities: tPosts('amenities'),
      location: tPosts('location'),
      approximate: tPosts('approximateLocation'),
      share: t('share'),
      viewProfile: tSeller('viewProfile'),
    },
  };
};

export type PostScreenView = ReturnType<typeof usePostScreen>;
