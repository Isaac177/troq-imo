import { useTranslation } from '@mungini/i18n';
import { NO_PARENT } from '@/types/options/options';

export const useOptionFormLabels = (isEdit: boolean) => {
  const { t } = useTranslation('adminOptions');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const f = (key: string) => translate(`form.${key}`);
  return {
    f,
    title: f(isEdit ? 'editTitle' : 'createTitle'),
    description: f(isEdit ? 'editDescription' : 'createDescription'),
    codeHelp: f(isEdit ? 'codeLocked' : 'codeHelp'),
    status: (code: string) => translate(`states.${code}`),
    noParentOption: { value: NO_PARENT, label: f('noParent') },
  };
};
