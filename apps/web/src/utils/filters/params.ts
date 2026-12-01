export const FILTER_KEYS = [
  'q', 'offerKind', 'propertyType', 'furnished', 'condition', 'water', 'electricity', 'roadAccess', 'documentType', 'pets', 'smoking', 'neighborhood', 'amenities',
  'bedroomsMin', 'bathroomsMin', 'roomsMin', 'parkingMin', 'minPrice', 'maxPrice', 'areaMin', 'areaMax', 'plotAreaMin', 'plotAreaMax',
  'guard', 'fence', 'camera', 'fencedPlot', 'verifiedOwner', 'postedWithin', 'sort',
] as const;

export type RawParams = Record<string, string | string[] | undefined>;

export const KEPT_ON_CLEAR = ['q', 'sort'];

export const pickFilters = (raw: RawParams): Record<string, string> => {
  const picked: Record<string, string> = {};
  for (const key of FILTER_KEYS) {
    const value = Array.isArray(raw[key]) ? raw[key]?.[0] : raw[key];
    if (value && value.trim()) picked[key] = value.trim();
  }
  return picked;
};

export const pageOf = (raw: RawParams) => {
  const value = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  return Math.max(1, Math.floor(Number(value)) || 1);
};

export const thresholdParam = (key: string) => (key === 'postedWithin' ? key : `${key}Min`);
