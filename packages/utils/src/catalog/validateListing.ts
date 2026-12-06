import type { CategoryRules, ListingPrice, ListingType, SellerType, ValidationViolation } from '@mungini/types';

const PRICE_MODELS_WITH_AMOUNT = ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE'] as const;
const PRICE_MODELS_REQUIRING_AMOUNT = ['FIXED', 'FROM', 'RANGE'] as const;

export const priceNeedsAmount = (model: ListingPrice['model']): boolean => (PRICE_MODELS_WITH_AMOUNT as readonly string[]).includes(model);

export const priceRequiresAmount = (model: ListingPrice['model']): boolean => (PRICE_MODELS_REQUIRING_AMOUNT as readonly string[]).includes(model);

export const priceNeedsMax = (model: ListingPrice['model']): boolean => model === 'RANGE';

export const validatePrice = (price: ListingPrice, rules: CategoryRules): ValidationViolation[] => {
  const found: ValidationViolation[] = [];
  const amount = price.cdf ?? price.usd ?? null;
  const maxAmount = price.maxCdf ?? price.maxUsd ?? null;
  if (!rules.priceModels.includes(price.model)) found.push({ code: 'CATEGORY_PRICE_MODEL_NOT_ALLOWED', key: 'price_model' });
  if (price.period !== null && !rules.pricePeriods.includes(price.period)) found.push({ code: 'CATEGORY_PRICE_PERIOD_NOT_ALLOWED', key: 'price_period' });
  if (priceRequiresAmount(price.model) && (amount === null || amount <= 0)) found.push({ code: 'PRICE_REQUIRED', key: 'price_cdf' });
  if (price.model === 'NEGOTIABLE' && amount !== null && amount <= 0) found.push({ code: 'PRICE_REQUIRED', key: 'price_cdf' });
  if (priceNeedsMax(price.model)) {
    if (maxAmount === null || maxAmount <= 0) found.push({ code: 'PRICE_REQUIRED', key: 'price_max_cdf' });
    else if (amount !== null && maxAmount < amount) found.push({ code: 'PRICE_RANGE_INVALID', key: 'price_max_cdf' });
  }
  return found;
};

export type ListingCoreInput = {
  listingType: ListingType | null;
  sellerType: SellerType | null;
  photoCount: number;
  price: ListingPrice;
};

export const validateListingCore = ({ listingType, sellerType, photoCount, price }: ListingCoreInput, rules: CategoryRules): ValidationViolation[] => {
  const found: ValidationViolation[] = [];
  if (listingType !== null && !rules.listingTypes.includes(listingType)) found.push({ code: 'CATEGORY_LISTING_TYPE_NOT_ALLOWED', key: 'listing_type' });
  if (sellerType !== null && !rules.sellerTypes.includes(sellerType)) found.push({ code: 'CATEGORY_SELLER_TYPE_NOT_ALLOWED', key: 'seller_type' });
  if (photoCount < rules.photosMin || photoCount > rules.photosMax) {
    found.push({ code: 'CATEGORY_PHOTOS_OUT_OF_RANGE', key: 'photos', params: { min: rules.photosMin, max: rules.photosMax } });
  }
  return [...found, ...validatePrice(price, rules)];
};
