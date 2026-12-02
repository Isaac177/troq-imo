import type { CityBranch, LocationRow } from '@/types/locations/locations';
import type { City } from '@/types/cities/cities';
import type { Region } from '@/types/regions/regions';

const byOrder = (left: Region, right: Region) => left.position - right.position || left.nameEn.localeCompare(right.nameEn);

const childrenByParent = (regions: Region[]) => {
  const map = new Map<string, Region[]>();
  for (const region of regions) {
    if (!region.parentId) continue;
    map.set(region.parentId, [...(map.get(region.parentId) ?? []), region]);
  }
  map.forEach((items) => items.sort(byOrder));
  return map;
};

export const buildLocationRows = (cities: City[], expanded: Set<string>, branches: Record<string, CityBranch>): LocationRow[] => {
  const rows: LocationRow[] = [];
  for (const city of cities) {
    const branch = branches[city.code];
    const regions = branch?.regions ?? [];
    const children = childrenByParent(regions);
    const root = regions.find((region) => region.level === 'CITY');
    const direct = root ? children.get(root.id) ?? [] : [];
    rows.push({ kind: 'city', key: city.code, depth: 0, city, places: branch && !branch.loading ? regions.filter((region) => region.level !== 'CITY').length : null, expandable: true });
    const walk = (items: Region[], depth: number) => {
      for (const region of items) {
        const nested = children.get(region.id) ?? [];
        rows.push({ kind: 'region', key: region.id, depth, region, places: nested.length, expandable: nested.length > 0 });
        if (expanded.has(region.id)) walk(nested, depth + 1);
      }
    };
    if (expanded.has(city.code)) walk(direct, 1);
  }
  return rows;
};
