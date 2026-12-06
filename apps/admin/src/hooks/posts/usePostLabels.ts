import { useTranslation } from '@mungini/i18n';
import { formatListingAmount, formatNumber } from '@mungini/utils';

export const usePostLabels = () => {
  const { t, i18n } = useTranslation('adminPosts');
  const translate = t as unknown as (key: string, options?: Record<string, string>) => string;
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    t: translate,
    language: i18n.language,
    format: (value: number) => formatNumber(value, i18n.language),
    status: (code: string) => lookup('statuses', code),
    reportStatus: (code: string) => lookup('reportStatuses', code),
    kind: (code: string | null | undefined) => lookup('kinds', code),
    reason: (code: string | null | undefined) => lookup('reasons', code),
    reportReason: (code: string | null | undefined) => lookup('reportReasons', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
    price: (price: { model?: string | null; cdf?: string | null; usd?: string | null; period: string }) => {
      const amount = price.model === 'ON_REQUEST' ? '' : formatListingAmount(price, i18n.language);
      if (amount === '') return translate('priceOnRequest');
      return price.period === 'MONTH' ? `${amount} ${translate('perMonth')}` : amount;
    },
    title: (post: { title?: string; titleEn?: string; titleFr?: string }) => (i18n.language === 'fr' ? post.titleFr || post.titleEn : post.titleEn || post.titleFr) || post.title || '',
  };
};
