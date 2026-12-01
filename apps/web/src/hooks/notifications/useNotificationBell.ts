'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useNotificationBellModel } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type NotificationBellLabels } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import { cityTimeZone } from '@/utils/posts/dates';
import { bellNotificationApi } from '@/services/notifications/bell.api';

type Copy = (key: string) => string;

export const useNotificationBell = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'notificationBell') as unknown as Copy;
  const { client, realtime, status, city } = useSession();
  const router = useRouter();
  const zone = cityTimeZone(city);
  const language = i18n.language;
  const api = useMemo(() => bellNotificationApi(client, () => language), [client, language]);
  const formatTime = useCallback((iso: string) => formatDateTime(iso, zone), [zone]);
  const model = useNotificationBellModel({
    api,
    realtime,
    enabled: status === 'authenticated',
    soundUrl: '/sounds/notification.wav',
    navigate: (path: string) => router.push(path),
    formatTime,
    allPath: '/notifications',
    onArrive: ([first]) => {
      if (first) toast({ title: first.title, description: first.body });
    },
  });
  const labels: NotificationBellLabels = {
    title: t('title'),
    open: t('open'),
    empty: t('empty'),
    markAll: t('markAll'),
    viewAll: t('viewAll'),
    loadFailed: t('loadFailed'),
    retry: t('retry'),
  };
  return { ...model, labels };
};
