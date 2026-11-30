import { useTranslation } from '@mungini/i18n';
import { formatCdf } from '@mungini/utils';

export const usePostLabels = () => {
  const { t, i18n } = useTranslation('ownerPosts');
  const translate = t as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  return {
    translate,
    language: i18n.language,
    status: (code: string) => lookup('statuses', code),
    kind: (code: string) => lookup('kinds', code),
    reason: (code: string | null | undefined) => lookup('reasons', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
    price: (post: { price?: string | null; priceOnRequest?: boolean; pricePeriod: string }) => {
      if (post.priceOnRequest) return translate('priceOnRequest');
      const amount = formatCdf(post.price, i18n.language, 0);
      return post.pricePeriod === 'MONTH' ? `${amount} ${translate('perMonth')}` : amount;
    },
    title: (post: { titleEn: string; titleFr: string }) => (i18n.language === 'fr' ? post.titleFr || post.titleEn : post.titleEn || post.titleFr),
    propertyName: (post: { propertyNameEn?: string | null; propertyNameFr?: string | null }) => (i18n.language === 'fr' ? post.propertyNameFr || post.propertyNameEn : post.propertyNameEn || post.propertyNameFr) || translate('noProperty'),
  };
};
