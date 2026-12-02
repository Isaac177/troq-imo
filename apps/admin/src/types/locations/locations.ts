import type { City } from '@/types/cities/cities';
import type { Region } from '@/types/regions/regions';

export type LocationRow =
  | { kind: 'city'; key: string; depth: number; city: City; places: number | null; expandable: boolean }
  | { kind: 'region'; key: string; depth: number; region: Region; places: number; expandable: boolean };

export type CityBranch = { regions: Region[]; loading: boolean };
