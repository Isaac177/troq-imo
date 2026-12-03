import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { HostAnalytics } from '@/types/host/overview';
import type { HostResult } from '@/types/host/posts';

export const getAnalytics = async (client: SessionClient, ownerId: string, days: number, offerId?: string): Promise<HostResult<HostAnalytics>> => {
  const response = await client.api.GET('/api/owner/owners/{ownerId}/analytics', { params: { path: { ownerId }, query: { days, ...(offerId ? { offerId } : {}) } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};
