import type { components } from '@mungini/api';

export type ListingFacets = components['schemas']['FacetResponse'];
export type FacetBucket = { from: number; to: number; count: number };
export type FacetRange = { min: number | null; max: number | null; selectedMin: number | null; selectedMax: number | null; buckets: FacetBucket[] };

export type FilterOption = { value: string; label: string; count: number; selected: boolean };
export type FilterFlag = { param: string; label: string; count: number; selected: boolean };

export type FilterGroupView =
  | { kind: 'checks'; key: string; title: string; single: boolean; options: FilterOption[] }
  | { kind: 'range'; key: string; title: string; minParam: string; maxParam: string; unit: string; plain: boolean; steps: number[] | null; range: FacetRange }
  | { kind: 'flags'; key: string; title: string; flags: FilterFlag[] };

export type FilterChip = { id: string; label: string; remove: () => void };
