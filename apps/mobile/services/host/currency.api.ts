import type { SessionClient } from '@mungini/session';
import { extendedApi } from '@mungini/session';
import type { PublicRate } from '@mungini/hooks';

export const fetchPublicRates = async (client: SessionClient): Promise<PublicRate[]> => {
  const response = await extendedApi(client).GET<PublicRate[]>('/api/public/currency-rates');
  return response.data?.data ?? [];
};
