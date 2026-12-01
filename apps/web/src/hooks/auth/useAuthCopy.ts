import { useTranslation } from '@mungini/i18n';

export type AuthCopy = (key: string, options?: Record<string, string | number>) => string;

export const useAuthCopy = (): AuthCopy => {
  const { i18n } = useTranslation();
  return i18n.getFixedT(i18n.language, 'guestAuth') as unknown as AuthCopy;
};
