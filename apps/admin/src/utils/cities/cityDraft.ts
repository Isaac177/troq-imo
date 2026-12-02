import type { City, CityDraft, CreateCityBody, UpdateCityBody } from '@/types/cities/cities';

const CODE_PATTERN = /^[A-Z0-9]{2,12}$/;

export const codeOf = (value: string): string => value
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toUpperCase()
  .replace(/[^A-Z0-9]/g, '')
  .slice(0, 12);

const text = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));

export const newCity = (): CityDraft => ({
  isEdit: false,
  code: '',
  codeTouched: false,
  countryCode: 'CD',
  nameEn: '',
  nameFr: '',
  timezone: 'Africa/Lubumbashi',
  language: 'fr',
  active: true,
  position: '',
  lat: '',
  lon: '',
  south: '',
  west: '',
  north: '',
  east: '',
});

export const cityFromRow = (row: City): CityDraft => ({
  isEdit: true,
  code: row.code,
  codeTouched: true,
  countryCode: row.countryCode,
  nameEn: row.nameEn,
  nameFr: row.nameFr,
  timezone: row.timezone,
  language: row.defaultLanguage,
  active: row.active,
  position: String(row.position),
  lat: text(row.centerLat),
  lon: text(row.centerLon),
  south: text(row.bounds?.south),
  west: text(row.bounds?.west),
  north: text(row.bounds?.north),
  east: text(row.bounds?.east),
});

const num = (value: string) => (value.trim() === '' ? null : Number(value.replace(',', '.')));
const inRange = (value: number, limit: number) => value >= -limit && value <= limit;

export const validateCity = (draft: CityDraft): string | null => {
  if (!draft.nameEn.trim() || !draft.nameFr.trim()) return 'nameRequired';
  if (!draft.isEdit && !CODE_PATTERN.test(draft.code)) return 'codeInvalid';
  const position = num(draft.position);
  if (position !== null && (!Number.isInteger(position) || position < 0)) return 'positionInvalid';
  const lat = num(draft.lat);
  const lon = num(draft.lon);
  if ((lat === null) !== (lon === null)) return 'centerBoth';
  if (lat !== null && lon !== null && (!inRange(lat, 90) || !inRange(lon, 180))) return 'centerInvalid';
  const edges = [draft.south, draft.west, draft.north, draft.east].map(num);
  const given = edges.filter((value) => value !== null).length;
  if (given !== 0 && given !== 4) return 'boundsAll';
  if (given === 4) {
    const [south, west, north, east] = edges as [number, number, number, number];
    if (!inRange(south, 90) || !inRange(north, 90) || !inRange(west, 180) || !inRange(east, 180) || south >= north || west >= east) return 'boundsInvalid';
  }
  return null;
};

const shared = (draft: CityDraft) => {
  const position = num(draft.position);
  const lat = num(draft.lat);
  const lon = num(draft.lon);
  const edges = [draft.south, draft.west, draft.north, draft.east].map(num);
  return {
    nameEn: draft.nameEn.trim(),
    nameFr: draft.nameFr.trim(),
    timezone: draft.timezone,
    active: draft.active,
    ...(position === null ? {} : { position }),
    ...(lat === null || lon === null ? {} : { centerLat: lat, centerLon: lon }),
    ...(edges.some((value) => value === null) ? {} : { bounds: { south: Number(draft.south.replace(',', '.')), west: Number(draft.west.replace(',', '.')), north: Number(draft.north.replace(',', '.')), east: Number(draft.east.replace(',', '.')) } }),
  };
};

export const createCityBody = (draft: CityDraft): CreateCityBody => ({ ...shared(draft), code: draft.code, countryCode: draft.countryCode, defaultLanguage: draft.language });

export const updateCityBody = (draft: CityDraft): UpdateCityBody => ({ ...shared(draft), defaultLanguage: draft.language });
