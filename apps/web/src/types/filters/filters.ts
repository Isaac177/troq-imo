import type { components } from '@mungini/api';

export type OfferFacets = components['schemas']['OfferFacets'];
export type FacetRange = components['schemas']['FacetRange'];

export type FilterOption = { value: string; label: string; count: number; selected: boolean };
export type FilterThreshold = { value: number; label: string; count: number; selected: boolean };
export type FilterFlag = { param: string; label: string; count: number; selected: boolean };

export type FilterGroupView =
  | { kind: 'checks'; key: string; title: string; options: FilterOption[] }
  | { kind: 'thresholds'; key: string; title: string; options: FilterThreshold[] }
  | { kind: 'range'; key: string; title: string; minParam: string; maxParam: string; unit: string; range: FacetRange }
  | { kind: 'flags'; key: string; title: string; flags: FilterFlag[] };

export type FilterChip = { id: string; label: string; remove: () => void };
