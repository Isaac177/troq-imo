import { useTranslation } from '@mungini/i18n';

export const useDefinitionLabels = () => {
  const { t } = useTranslation('adminAttributes');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    f: (key: string) => translate(`form.${key}`),
    type: (code: string) => translate(`types.${code}`),
    filter: (code: string) => translate(`filters.${code}`),
    unit: (code: string) => translate(`units.${code}`),
    status: (code: string) => translate(`states.${code}`),
  };
};

export type DefinitionLabels = ReturnType<typeof useDefinitionLabels>;
