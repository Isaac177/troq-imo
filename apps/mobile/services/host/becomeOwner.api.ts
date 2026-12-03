import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { HostResult } from '@/types/host/posts';

export type BecomeOwnerResult = { ownerId: string; displayName: string; created: boolean };

export const becomeOwner = async (client: SessionClient): Promise<HostResult<BecomeOwnerResult>> => {
  const response = await extendedApi(client).POST<BecomeOwnerResult>('/api/guest/owner', { body: {} });
  if (!response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data, error: null };
};
