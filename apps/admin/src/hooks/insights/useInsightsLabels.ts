import { useTranslation } from '@mungini/i18n';

export const useInsightsLabels = () => {
  const { t } = useTranslation('adminInsights');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    t: translate,
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('errors.generic') : text;
    },
  };
};

export type InsightsLabels = ReturnType<typeof useInsightsLabels>;
