import type { AttributeDefinition, CategoryRules, OptionSets } from '@mungini/types';

export const definition = (overrides: Partial<AttributeDefinition> & Pick<AttributeDefinition, 'key' | 'valueType'>): AttributeDefinition => ({
  groupKey: 'basics',
  unit: null,
  label: overrides.key,
  help: null,
  required: 'NEVER',
  min: null,
  max: null,
  step: null,
  maxLength: null,
  pattern: null,
  optionSet: null,
  dependsOnKey: null,
  filterable: 'NONE',
  searchableWeight: null,
  sortable: false,
  sensitive: false,
  fact: false,
  showOnCard: false,
  cardPosition: null,
  showOnDetail: true,
  position: 0,
  filterPosition: null,
  aiHint: null,
  version: 1,
  ...overrides,
});

export const optionSets: OptionSets = {
  makes: [
    { code: 'toyota', parentCode: null, label: 'Toyota', position: 1, meta: null },
    { code: 'honda', parentCode: null, label: 'Honda', position: 2, meta: null },
  ],
  models: [
    { code: 'corolla', parentCode: 'toyota', label: 'Corolla', position: 1, meta: null },
    { code: 'civic', parentCode: 'honda', label: 'Civic', position: 1, meta: null },
  ],
};

export const rules: CategoryRules = {
  listingTypes: ['SELL', 'WANTED'],
  priceModels: ['FIXED', 'NEGOTIABLE', 'ON_REQUEST'],
  pricePeriods: ['ONE_TIME'],
  expiryDays: 60,
  photosMin: 1,
  photosMax: 10,
  moderationLevel: 'STANDARD',
  contactMode: 'REVEAL',
  sellerTypes: ['INDIVIDUAL', 'BUSINESS'],
  allowsWanted: true,
  verticalModules: [],
};

export const translateKeys = (key: string, params?: Record<string, string | number>): string =>
  params === undefined ? key : `${key}|${Object.entries(params).map(([name, value]) => `${name}=${value}`).join(',')}`;
