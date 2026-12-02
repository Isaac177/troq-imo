export const RULE_FIELD_NAMES = [
  'listingTypes',
  'priceModels',
  'pricePeriods',
  'expiryDays',
  'photosMin',
  'photosMax',
  'moderationLevel',
  'contactMode',
  'sellerTypes',
  'verticalModules',
] as const;

export type RuleFieldName = (typeof RULE_FIELD_NAMES)[number];

export type RuleListName = 'listingTypes' | 'priceModels' | 'pricePeriods' | 'sellerTypes' | 'verticalModules';
export type RuleNumberName = 'expiryDays' | 'photosMin' | 'photosMax';
export type RuleChoiceName = 'moderationLevel' | 'contactMode';

export type RuleFieldKind = 'list' | 'number' | 'choice';

export type RuleFieldConfig = {
  name: RuleFieldName;
  kind: RuleFieldKind;
  options: readonly string[];
  min?: number;
  max?: number;
};

export const LISTING_TYPES = ['SELL', 'RENT_LONG', 'RENT_SHORT', 'HIRE', 'OFFER_SERVICE', 'WANTED', 'EXCHANGE', 'GIVE_AWAY', 'VACANCY', 'RESUME'] as const;
export const PRICE_MODELS = ['FIXED', 'NEGOTIABLE', 'FROM', 'RANGE', 'ON_REQUEST', 'FREE', 'EXCHANGE'] as const;
export const PRICE_PERIODS = ['ONE_TIME', 'HOUR', 'DAY', 'NIGHT', 'WEEK', 'MONTH', 'YEAR', 'PER_UNIT'] as const;
export const MODERATION_LEVELS = ['LIGHT', 'STANDARD', 'STRICT'] as const;
export const CONTACT_MODES = ['REVEAL', 'REVEAL_SIGNED_IN', 'IN_APP', 'APPLY'] as const;
export const SELLER_TYPES = ['INDIVIDUAL', 'BUSINESS'] as const;
export const VERTICAL_MODULES = ['RESERVATIONS', 'APPLICATIONS', 'QUOTES', 'APPOINTMENTS', 'VEHICLE_CHECKS'] as const;

export type RuleValues = {
  listingTypes: string[];
  priceModels: string[];
  pricePeriods: string[];
  sellerTypes: string[];
  verticalModules: string[];
  expiryDays: string;
  photosMin: string;
  photosMax: string;
  moderationLevel: string;
  contactMode: string;
};

export type RuleDraft = {
  values: RuleValues;
  inherited: Record<RuleFieldName, boolean>;
};

export const RULE_FIELDS: RuleFieldConfig[] = [
  { name: 'listingTypes', kind: 'list', options: LISTING_TYPES },
  { name: 'priceModels', kind: 'list', options: PRICE_MODELS },
  { name: 'pricePeriods', kind: 'list', options: PRICE_PERIODS },
  { name: 'sellerTypes', kind: 'list', options: SELLER_TYPES },
  { name: 'verticalModules', kind: 'list', options: VERTICAL_MODULES },
  { name: 'expiryDays', kind: 'number', options: [], min: 1, max: 365 },
  { name: 'photosMin', kind: 'number', options: [], min: 0, max: 100 },
  { name: 'photosMax', kind: 'number', options: [], min: 0, max: 100 },
  { name: 'moderationLevel', kind: 'choice', options: MODERATION_LEVELS },
  { name: 'contactMode', kind: 'choice', options: CONTACT_MODES },
];

export const RULE_ERROR_FIELDS = [...RULE_FIELD_NAMES, 'allowsWanted'] as const;
