import { useTranslation } from '@mungini/i18n';

export const useCreditLabels = () => {
  const { t, i18n } = useTranslation('ownerAssistantCredits');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    translate,
    language: i18n.language.startsWith('fr') ? 'fr' : 'en',
    status: (code: string) => lookup('statuses', code),
    provider: (code: string) => lookup('providers', code),
    reason: (code: string | null) => (code ? lookup('reasons', code) : ''),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
  };
};
