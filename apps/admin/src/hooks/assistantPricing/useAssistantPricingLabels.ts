import { useTranslation } from '@mungini/i18n';

export const useAssistantPricingLabels = () => {
  const { t, i18n } = useTranslation('adminAssistantPricing');
  const translate = t as unknown as (key: string) => string;
  return {
    t: translate,
    language: i18n.language.startsWith('fr') ? 'fr' as const : 'en' as const,
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
  };
};

export type AssistantPricingLabels = ReturnType<typeof useAssistantPricingLabels>;
