import { useTranslation } from '@mungini/i18n';
import { useShellCounts } from '@/hooks/notifications/useShellCounts';

export const useScreenHeader = () => {
  const { t } = useTranslation('mobile');
  const counts = useShellCounts();
  return { notificationsLabel: t('tabs.notifications'), notificationsCount: counts.notifications };
};
