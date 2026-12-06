import { useTranslation } from '@mungini/i18n';

export const useTrashLabels = () => {
  const { t, i18n } = useTranslation('adminTrash');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return {
    t: translate,
    language: i18n.language.startsWith('fr') ? 'fr' : 'en',
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('errors.generic') : text;
    },
  };
};

export type TrashLabels = ReturnType<typeof useTrashLabels>;
