import { useTranslation } from '@mungini/i18n';

export const useAssistantCreditLabels = () => {
  const { t, i18n } = useTranslation('adminAssistantCredits');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    t: translate,
    language: i18n.language.startsWith('fr') ? 'fr' : 'en',
    status: (code: string) => lookup('statuses', code),
    provider: (code: string) => lookup('providers', code),
    reason: (code: string) => lookup('reasons', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
  };
};
