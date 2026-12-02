import type { AdminCategoryDetail, UpdateCategoryBody } from '@/types/categories/categories';
import { RULE_FIELD_NAMES, type RuleDraft, type RuleFieldName, type RuleValues } from '@/types/categories/rules';

const valuesFrom = (source: AdminCategoryDetail['effectiveRules']): RuleValues => ({
  listingTypes: [...source.listingTypes],
  priceModels: [...source.priceModels],
  pricePeriods: [...source.pricePeriods],
  sellerTypes: [...source.sellerTypes],
  verticalModules: [...source.verticalModules],
  expiryDays: String(source.expiryDays),
  photosMin: String(source.photosMin),
  photosMax: String(source.photosMax),
  moderationLevel: source.moderationLevel,
  contactMode: source.contactMode,
});

export const isRoot = (detail: AdminCategoryDetail) => !detail.parentId;

export const draftFromDetail = (detail: AdminCategoryDetail): RuleDraft => {
  const own = detail.ownRules;
  const inheritedFlags = Object.fromEntries(RULE_FIELD_NAMES.map((name) => [name, !isRoot(detail) && own[name] == null])) as Record<RuleFieldName, boolean>;
  return { values: valuesFrom(detail.effectiveRules), inherited: inheritedFlags };
};

export const isDirty = (draft: RuleDraft, base: RuleDraft): boolean => RULE_FIELD_NAMES.some((name) => {
  if (draft.inherited[name] !== base.inherited[name]) return true;
  return !draft.inherited[name] && JSON.stringify(draft.values[name]) !== JSON.stringify(base.values[name]);
});

const listOrNull = (draft: RuleDraft, name: 'listingTypes' | 'priceModels' | 'pricePeriods' | 'sellerTypes' | 'verticalModules') => (draft.inherited[name] ? null : draft.values[name]);
const numberOrNull = (draft: RuleDraft, name: 'expiryDays' | 'photosMin' | 'photosMax') => (draft.inherited[name] ? null : Number(draft.values[name]));
const textOrNull = (draft: RuleDraft, name: 'moderationLevel' | 'contactMode') => (draft.inherited[name] ? null : draft.values[name]);

export const rulesBody = (draft: RuleDraft, version: number, root: boolean): UpdateCategoryBody => {
  const inheritedNames = RULE_FIELD_NAMES.filter((name) => draft.inherited[name]);
  const listingOwn = !draft.inherited.listingTypes;
  return {
    expectedVersion: version,
    rules: {
      listingTypes: listOrNull(draft, 'listingTypes'),
      priceModels: listOrNull(draft, 'priceModels'),
      pricePeriods: listOrNull(draft, 'pricePeriods'),
      sellerTypes: listOrNull(draft, 'sellerTypes'),
      verticalModules: listOrNull(draft, 'verticalModules'),
      expiryDays: numberOrNull(draft, 'expiryDays'),
      photosMin: numberOrNull(draft, 'photosMin'),
      photosMax: numberOrNull(draft, 'photosMax'),
      moderationLevel: textOrNull(draft, 'moderationLevel'),
      contactMode: textOrNull(draft, 'contactMode'),
      allowsWanted: listingOwn ? draft.values.listingTypes.includes('WANTED') : null,
    },
    inherit: root || inheritedNames.length === 0 ? null : [...inheritedNames, ...(listingOwn ? [] : ['allowsWanted'])],
  };
};

export const validateRules = (draft: RuleDraft): string | null => {
  const min = Number(draft.values.photosMin);
  const max = Number(draft.values.photosMax);
  const numbers = (['expiryDays', 'photosMin', 'photosMax'] as const).filter((name) => !draft.inherited[name]);
  if (numbers.some((name) => !Number.isInteger(Number(draft.values[name])) || draft.values[name].trim() === '')) return 'numberInvalid';
  if (!draft.inherited.photosMin && !draft.inherited.photosMax && min > max) return 'photosOrder';
  const lists = (['listingTypes', 'priceModels', 'pricePeriods', 'sellerTypes'] as const).filter((name) => !draft.inherited[name]);
  if (lists.some((name) => draft.values[name].length === 0)) return 'listEmpty';
  return null;
};
