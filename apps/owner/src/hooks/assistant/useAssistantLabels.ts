import { useTranslation } from '@mungini/i18n';

export const useAssistantLabels = () => {
  const { t, i18n } = useTranslation('ownerAssistant');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    translate,
    language: i18n.language.startsWith('fr') ? 'fr' : 'en',
    status: (code: string) => lookup('statuses', code),
    tool: (code: string) => lookup('tools', code),
    field: (code: string) => lookup('fields', code),
    source: (code: string) => lookup('sources', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
  };
};
