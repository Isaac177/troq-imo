import { formatListingAmount } from '@mungini/utils';
import type { ListingDetail } from '@/services/guest/listings.server';

export const pick = (language: string, fr: string, en: string) => (language === 'fr' ? fr || en : en || fr);

export const priceLabel = (price: ListingDetail['price'], language: string, perMonth: string, onRequest: string) => {
  const amount = price.model === 'ON_REQUEST' ? '' : formatListingAmount({ cdf: price.cdf, usd: price.usd }, language);
  if (amount === '') return onRequest;
  return price.period === 'MONTH' ? `${amount} ${perMonth}` : amount;
};
