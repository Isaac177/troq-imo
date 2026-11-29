import { useTranslation } from '@mungini/i18n';

export const useConsumptionLabels = () => {
  const { t, i18n } = useTranslation('adminAssistantConsumption');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string) => {
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    t: translate,
    language: i18n.language.startsWith('fr') ? 'fr' as const : 'en' as const,
    reason: (code: string) => lookup('reasons', code),
    taskStatus: (code: string) => lookup('taskStatuses', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
  };
};

export type ConsumptionLabels = ReturnType<typeof useConsumptionLabels>;
