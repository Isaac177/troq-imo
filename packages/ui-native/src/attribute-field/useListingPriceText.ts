import type { ListingPrice as ListingPriceValue } from '@mungini/types';
import { formatPrice } from '@mungini/utils';
import { useCatalogCopy } from '../copy/useCatalogCopy';

export const useListingPriceText = (price: ListingPriceValue, showPeriod: boolean): string => {
  const copy = useCatalogCopy();
  return formatPrice(price, { locale: copy.locale, translate: copy.translatePrice, showPeriod });
};
