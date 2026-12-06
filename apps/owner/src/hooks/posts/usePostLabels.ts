import { useTranslation } from '@mungini/i18n';
import { formatListingAmount } from '@mungini/utils';

type PriceLike = { model?: string | null; cdf?: string | null; usd?: string | null; period?: string | null };
type TitleLike = { title?: string; translations?: { locale: string; title: string }[] };

export const usePostLabels = () => {
  const { t, i18n } = useTranslation('ownerPosts');
  const { t: tTypes } = useTranslation('priceModels');
  const translate = t as unknown as (key: string) => string;
  const translateType = tTypes as unknown as (key: string) => string;
  const lookup = (prefix: string, code: string | null | undefined) => {
    if (!code) return '';
    const key = `${prefix}.${code}`;
    const text = translate(key);
    return text === key ? code : text;
  };
  const language = i18n.language.startsWith('fr') ? 'fr' : 'en';
  return {
    translate,
    language: i18n.language,
    status: (code: string) => lookup('statuses', code),
    kind: (code: string | null | undefined) => {
      if (!code) return '';
      const key = `listingTypes.${code}`;
      const text = translateType(key);
      return text === key ? code : text;
    },
    reason: (code: string | null | undefined) => lookup('reasons', code),
    error: (code: string | null) => {
      const key = `errors.${code ?? ''}`;
      const text = translate(key);
      return text === key ? translate('error') : text;
    },
    price: (price: PriceLike) => {
      if (price.model === 'ON_REQUEST') return translate('priceOnRequest');
      const amount = formatListingAmount(price, i18n.language);
      if (amount === '') return '';
      return price.period === 'MONTH' ? `${amount} ${translate('perMonth')}` : amount;
    },
    title: (post: TitleLike) => post.translations?.find((item) => item.locale === language)?.title || post.title || '',
    propertyName: (post: { propertyNameEn?: string | null; propertyNameFr?: string | null }) => (i18n.language === 'fr' ? post.propertyNameFr || post.propertyNameEn : post.propertyNameEn || post.propertyNameFr) || translate('noProperty'),
  };
};
