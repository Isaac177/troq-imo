import { apiErrorCode, extendedApi, type SessionClient } from '@mungini/session';

export type BecomeOwnerResult = { ok: true } | { ok: false; code: string | null };

export const becomeOwner = async (client: SessionClient): Promise<BecomeOwnerResult> => {
  const response = await extendedApi(client).POST<{ ownerId: string; created: boolean }>('/api/guest/owner', { body: {} });
  if (response.error || !response.data) return { ok: false, code: apiErrorCode(response.error) };
  const refreshed = await client.refresh();
  return refreshed ? { ok: true } : { ok: false, code: null };
};
