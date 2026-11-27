import type { SessionClient } from '@mungini/session';
import type { City } from '@/types/cities/cities';

export const listCities = async (client: SessionClient): Promise<City[]> => {
  const result = await client.api.GET('/api/public/cities');
  if (!result.data) throw new Error('CITIES_LOAD_FAILED');
  return result.data.data;
};
