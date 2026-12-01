import { formatDateTime, formatDay } from '@mungini/utils';

const ZONES: Record<string, string> = { GOMA: 'Africa/Lubumbashi', KIN: 'Africa/Kinshasa' };

export const cityTimeZone = (city: string) => ZONES[city] ?? 'Africa/Lubumbashi';

export const postDay = (value: string | null | undefined, city: string) => (value ? formatDay(value, cityTimeZone(city)) : '');

export const postDateTime = (value: string | null | undefined, city: string) => (value ? formatDateTime(value, cityTimeZone(city)) : '');
