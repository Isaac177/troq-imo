import { useTranslation } from '@mungini/i18n';
import type { RuleFieldName } from '@/types/categories/rules';

export const useCategoryRuleLabels = () => {
  const { t } = useTranslation('adminCategoryRules');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    label: (name: RuleFieldName) => translate(`rules.fields.${name}.label`),
    hint: (name: RuleFieldName) => translate(`rules.fields.${name}.hint`),
    option: (name: RuleFieldName, code: string) => translate(`rules.options.${name}.${code}`),
    inherit: translate('rules.inherit'),
    wantedNote: translate('rules.wantedNote'),
    save: translate('rules.save'),
    reset: translate('rules.reset'),
    title: translate('rules.title'),
    subtitle: translate('rules.subtitle'),
    rootNote: translate('rules.rootNote'),
  };
};
