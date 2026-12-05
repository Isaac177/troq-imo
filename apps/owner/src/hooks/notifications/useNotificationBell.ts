import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotificationBellModel } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast, type NotificationBellLabels } from '@mungini/ui-web';
import { formatDateTime } from '@mungini/utils';
import { useCityTimezone } from '@/hooks/cases/useCityTimezone';
import { bellNotificationApi } from '@/services/notifications/bell.api';

type Copy = (key: string) => string;

export const useNotificationBell = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'notificationBell') as unknown as Copy;
  const { client, realtime } = useSession();
  const navigate = useNavigate();
  const timezone = useCityTimezone();
  const language = i18n.language;
  const api = useMemo(() => bellNotificationApi(client, () => language), [client, language]);
  const formatTime = useCallback((iso: string) => formatDateTime(iso, timezone), [timezone]);
  const model = useNotificationBellModel({
    api,
    realtime,
    enabled: true,
    soundUrl: `${import.meta.env.BASE_URL}sounds/notification.wav`,
    navigate: navigate,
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
