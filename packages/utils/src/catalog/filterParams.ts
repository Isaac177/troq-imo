import type { AttributeDefinition } from '@mungini/types';
import { filterableDefinitions } from './effective';

export type FilterParamKind = 'single' | 'multi' | 'boolean' | 'rangeMin' | 'rangeMax';

export type FilterParamSpec = {
  param: string;
  kind: FilterParamKind;
  attributeKey: string | null;
};

export const BASE_FILTER_PARAMS: FilterParamSpec[] = [
  { param: 'q', kind: 'single', attributeKey: null },
  { param: 'type', kind: 'single', attributeKey: null },
  { param: 'region', kind: 'single', attributeKey: null },
  { param: 'price_min', kind: 'rangeMin', attributeKey: null },
  { param: 'price_max', kind: 'rangeMax', attributeKey: null },
  { param: 'sort', kind: 'single', attributeKey: null },
];

export const rangeParams = (key: string): { min: string; max: string } => ({ min: `${key}_min`, max: `${key}_max` });

export const paramSpecsOf = (definition: AttributeDefinition): FilterParamSpec[] => {
  const attributeKey = definition.key;
  switch (definition.filterable) {
    case 'EQUALS':
      return [{ param: definition.key, kind: 'single', attributeKey }];
    case 'MULTI':
      return [{ param: definition.key, kind: 'multi', attributeKey }];
    case 'BOOLEAN':
      return [{ param: definition.key, kind: 'boolean', attributeKey }];
    case 'RANGE': {
      const names = rangeParams(definition.key);
      return [
        { param: names.min, kind: 'rangeMin', attributeKey },
        { param: names.max, kind: 'rangeMax', attributeKey },
      ];
    }
    default:
      return [];
  }
};

export const filterParamSpecs = (definitions: AttributeDefinition[]): FilterParamSpec[] => [
  ...BASE_FILTER_PARAMS,
  ...filterableDefinitions(definitions).flatMap(paramSpecsOf),
];
