import { useTranslation } from '@mungini/i18n';

export const useMessagesScreen = () => {
  const { t } = useTranslation('mobile');

  return { title: t('messages.title'), unavailable: t('messages.unavailable') };
};
