import { useTranslation } from '@mungini/i18n';

export const useTopupLabels = () => {
  const { t, i18n } = useTranslation('ownerCredits');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    translate,
    language: i18n.language,
    provider: (code: string) => lookup('topup.providers', code),
    state: (code: string) => lookup('topup.states', code),
    reason: (code: string | null) => (code ? lookup('topup.reasons', code) : ''),
    error: (code: string | null) => {
      const key = `topup.errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('topup.errors.default') : text;
    },
  };
};
