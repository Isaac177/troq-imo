import { useTranslation } from '@mungini/i18n';

export const useGroupLabels = () => {
  const { t } = useTranslation('adminAttributeGroups');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    f: (key: string) => translate(`form.${key}`),
    status: (code: string) => translate(`states.${code}`),
  };
};
