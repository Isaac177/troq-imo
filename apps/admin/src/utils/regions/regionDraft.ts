import type { CreateRegionBody, Region, RegionDraft, UpdateRegionBody } from '@/types/regions/regions';

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_ALIASES = 20;

export const slugOf = (value: string): string => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

export const newRegion = (cityCode: string): RegionDraft => ({
  id: null,
  cityCode,
  level: 'NEIGHBORHOOD',
  parentId: '',
  slug: '',
  slugTouched: false,
  nameEn: '',
  nameFr: '',
  position: '',
  active: true,
  lat: '',
  lon: '',
  aliases: [],
  aliasInput: '',
});

export const regionFromRow = (row: Region): RegionDraft => ({
  id: row.id,
  cityCode: row.cityCode,
  level: row.level,
  parentId: row.parentId ?? '',
  slug: row.slug,
  slugTouched: true,
  nameEn: row.nameEn,
  nameFr: row.nameFr,
  position: String(row.position),
  active: row.active,
  lat: row.centroidLat === null || row.centroidLat === undefined ? '' : String(row.centroidLat),
  lon: row.centroidLon === null || row.centroidLon === undefined ? '' : String(row.centroidLon),
  aliases: row.aliases,
  aliasInput: '',
});

const numberOrNull = (value: string) => (value.trim() === '' ? null : Number(value.replace(',', '.')));

export const validateRegion = (draft: RegionDraft): string | null => {
  if (!draft.nameEn.trim() || !draft.nameFr.trim()) return 'nameRequired';
  if (!SLUG_PATTERN.test(draft.slug) || draft.slug.length > 80) return 'slugInvalid';
  if (!draft.id && !draft.parentId) return 'parentRequired';
  const position = numberOrNull(draft.position);
  if (position !== null && (!Number.isInteger(position) || position < 0)) return 'positionInvalid';
  const lat = numberOrNull(draft.lat);
  const lon = numberOrNull(draft.lon);
  if ((lat === null) !== (lon === null)) return 'centroidBoth';
  if (lat !== null && lon !== null && (!(lat >= -90 && lat <= 90) || !(lon >= -180 && lon <= 180))) return 'centroidInvalid';
  if (draft.aliases.length > MAX_ALIASES) return 'aliasesTooMany';
  return null;
};

const shared = (draft: RegionDraft) => {
  const position = numberOrNull(draft.position);
  const lat = numberOrNull(draft.lat);
  const lon = numberOrNull(draft.lon);
  return {
    slug: draft.slug,
    nameEn: draft.nameEn.trim(),
    nameFr: draft.nameFr.trim(),
    active: draft.active,
    aliases: draft.aliases,
    ...(position === null ? {} : { position }),
    ...(lat === null || lon === null ? {} : { centroidLat: lat, centroidLon: lon }),
  };
};

export const createRegionBody = (draft: RegionDraft): CreateRegionBody => ({ ...shared(draft), cityCode: draft.cityCode, level: draft.level, parentId: draft.parentId });

export const updateRegionBody = (draft: RegionDraft): UpdateRegionBody => shared(draft);
