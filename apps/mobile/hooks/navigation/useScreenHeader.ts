import { useTranslation } from '@mungini/i18n';

export const useScreenHeader = () => {
  const { t } = useTranslation('mobile');
  return { notificationsLabel: t('tabs.notifications') };
};
