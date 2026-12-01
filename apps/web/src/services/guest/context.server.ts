import { cookies } from 'next/headers';
import { CITY_COOKIE, type CityCode } from '@/utils/posts/city';

export const currentCity = async (): Promise<CityCode> => ((await cookies()).get(CITY_COOKIE)?.value === 'KIN' ? 'KIN' : 'GOMA');

export const currentLanguage = async (): Promise<'en' | 'fr'> => ((await cookies()).get('mungini-language')?.value === 'fr' ? 'fr' : 'en');
