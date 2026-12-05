import { useTranslation } from '@mungini/i18n';

export type TextPageTranslate = (key: string, options?: Record<string, unknown>) => string;

const KNOWN_ERRORS = ['TEXT_PAGE_NOT_FOUND', 'TEXT_PAGE_FIELD_INVALID', 'MALFORMED_REQUEST', 'PERMISSION_MISSING', 'FORBIDDEN'];

export const useTextPageCopy = () => {
  const { t, i18n } = useTranslation('adminTextPages');
  const translate = t as unknown as TextPageTranslate;
  const french = i18n.language.startsWith('fr');
  const message = (code: string | null) => (code && KNOWN_ERRORS.includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));
  return { translate, french, message };
};
