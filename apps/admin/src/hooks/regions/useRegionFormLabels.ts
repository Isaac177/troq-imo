import { useTranslation } from '@mungini/i18n';

export const useRegionFormLabels = (isEdit: boolean) => {
  const { t } = useTranslation('adminRegions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const f = (key: string) => translate(`form.${key}`);
  return {
    f,
    title: f(isEdit ? 'editTitle' : 'createTitle'),
    description: f(isEdit ? 'editDescription' : 'createDescription'),
    level: (code: string) => translate(`levels.${code}`),
  };
};
