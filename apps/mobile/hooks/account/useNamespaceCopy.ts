import { useTranslation } from '@mungini/i18n';

export type NamespaceCopy = (key: string, options?: Record<string, string | number>) => string;

export const useNamespaceCopy = (namespace: string): NamespaceCopy => {
  const { i18n } = useTranslation();
  return i18n.getFixedT(i18n.language, namespace as 'common') as unknown as NamespaceCopy;
};
