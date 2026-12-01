export type CityCode = 'GOMA' | 'KIN';

export const cityFromSegment = (segment: string): CityCode | null => {
  const value = segment.toLowerCase();
  if (value === 'goma') return 'GOMA';
  if (value === 'kin') return 'KIN';
  return null;
};

export const segmentFromCity = (city: string) => (city === 'KIN' ? 'kin' : 'goma');

export const CITY_COOKIE = 'mungini-city';
