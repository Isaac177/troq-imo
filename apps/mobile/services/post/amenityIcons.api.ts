import type { SessionClient } from '@mungini/session';

export const fetchAmenityIcons = async (client: SessionClient, language: string): Promise<Record<string, string>> => {
  const response = await client.api.GET('/api/public/amenities', { params: { query: { locale: language, page: 1, pageSize: 100 } } });
  if (response.error || !response.data) throw new Error('AMENITIES_UNAVAILABLE');
  const icons: Record<string, string> = {};
  for (const item of response.data.data.items) {
    icons[item.name.toLowerCase()] = item.icon;
    icons[item.code.toLowerCase()] = item.icon;
  }
  return icons;
};
