import { useTranslation } from '@mungini/i18n';
import { formatNumber } from '@mungini/utils';

type Translate = (key: string, options?: Record<string, string>) => string;

export const useBulkLabels = () => {
  const { t, i18n } = useTranslation('adminBulk');
  const translate = t as unknown as Translate;

  return {
    t: translate,
    verb: (key: string) => translate(`verbs.${key}`),
    noun: (key: string) => translate(`nouns.${key}`),
    format: (value: number) => formatNumber(value, i18n.language),
  };
};
