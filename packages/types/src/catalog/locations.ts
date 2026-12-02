import type { RegionLevel } from './vocabularies';

export type CityItem = {
  code: string;
  name: string;
};

export type RegionItem = {
  id: string;
  cityCode: string;
  parentId: string | null;
  level: RegionLevel;
  slug: string;
  name: string;
};
