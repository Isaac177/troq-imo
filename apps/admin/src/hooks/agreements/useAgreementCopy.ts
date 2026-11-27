import { useTranslation } from '@mungini/i18n';

export const AGREEMENTS_NAMESPACE = 'adminAgreements';

export type AgreementTranslate = (key: string, options?: Record<string, unknown>) => string;

export const useAgreementCopy = () => {
  const { t, i18n } = useTranslation('adminAgreements');
  const translate = t as unknown as AgreementTranslate;
  const french = i18n.language.startsWith('fr');
  return { translate, french };
};
