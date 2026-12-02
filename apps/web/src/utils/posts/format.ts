import { formatCdf } from '@mungini/utils';
import type { ListingDetail } from '@/services/guest/listings.server';

export const pick = (language: string, fr: string, en: string) => (language === 'fr' ? fr || en : en || fr);

export const priceLabel = (price: ListingDetail['price'], language: string, perMonth: string, onRequest: string) => {
  if (price.model === 'ON_REQUEST' || price.cdf === null || price.cdf === undefined) return onRequest;
  const amount = formatCdf(price.cdf, language, 0);
  return price.period === 'MONTH' ? `${amount} ${perMonth}` : amount;
};
