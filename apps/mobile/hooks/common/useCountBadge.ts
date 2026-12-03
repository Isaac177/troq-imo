import { useTranslation } from '@mungini/i18n';
import { formatNumber } from '@mungini/utils';

const MAX = 99;

export const useCountBadge = (count: number) => {
  const { i18n } = useTranslation();
  const capped = count > MAX ? `${formatNumber(MAX, i18n.language)}+` : formatNumber(count, i18n.language);
  return { visible: count > 0, text: capped };
};
