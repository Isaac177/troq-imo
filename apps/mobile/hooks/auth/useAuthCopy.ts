import { useTranslation } from '@mungini/i18n';

export type AuthCopy = (key: string, options?: Record<string, string | number>) => string;

export const useAuthCopy = (): AuthCopy => {
  const { t } = useTranslation('guestAuth');
  return t as unknown as AuthCopy;
};
