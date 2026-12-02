export const VALUE_TYPES = [
  'TEXT',
  'LONG_TEXT',
  'INTEGER',
  'DECIMAL',
  'BOOLEAN',
  'CHOICE',
  'MULTI_CHOICE',
  'DATE',
  'YEAR',
  'PHONE',
  'URL',
  'MONEY_CDF',
  'RANGE_INTEGER',
  'RANGE_MONEY_CDF',
] as const;
export type ValueType = (typeof VALUE_TYPES)[number];

export const REQUIRED_LEVELS = ['ALWAYS', 'ON_PUBLISH', 'NEVER'] as const;
export type RequiredLevel = (typeof REQUIRED_LEVELS)[number];

export const FILTERABLE_KINDS = ['NONE', 'EQUALS', 'MULTI', 'RANGE', 'BOOLEAN'] as const;
export type FilterableKind = (typeof FILTERABLE_KINDS)[number];

export const LISTING_TYPES = ['SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const PRICE_MODELS = ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE'] as const;
export type PriceModel = (typeof PRICE_MODELS)[number];

export const PRICE_PERIODS = ['ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT'] as const;
export type PricePeriod = (typeof PRICE_PERIODS)[number];

export const CATEGORY_STATUSES = ['ACTIVE', 'HIDDEN', 'RETIRED'] as const;
export type CategoryStatus = (typeof CATEGORY_STATUSES)[number];

export const MODERATION_LEVELS = ['LIGHT', 'STANDARD', 'STRICT'] as const;
export type ModerationLevel = (typeof MODERATION_LEVELS)[number];

export const CONTACT_MODES = ['REVEAL', 'REVEAL_SIGNED_IN', 'IN_APP', 'APPLY'] as const;
export type ContactMode = (typeof CONTACT_MODES)[number];

export const SELLER_TYPES = ['INDIVIDUAL', 'BUSINESS'] as const;
export type SellerType = (typeof SELLER_TYPES)[number];

export const LOCATION_PRECISIONS = ['EXACT', 'APPROXIMATE', 'HIDDEN'] as const;
export type LocationPrecision = (typeof LOCATION_PRECISIONS)[number];

export const TRANSLATION_ORIGINS = ['SELLER', 'MACHINE', 'STAFF'] as const;
export type TranslationOrigin = (typeof TRANSLATION_ORIGINS)[number];

export const REGION_LEVELS = ['CITY', 'COMMUNE', 'NEIGHBORHOOD'] as const;
export type RegionLevel = (typeof REGION_LEVELS)[number];

export const ATTRIBUTE_UNITS = ['m2', 'km', 'cc', 'kg', 'l', 'hp', 'gb', 'inch', 'hour', 'year'] as const;
export type AttributeUnit = (typeof ATTRIBUTE_UNITS)[number];
