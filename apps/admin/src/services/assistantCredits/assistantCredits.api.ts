import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AssistantCreditsResult, AssistantPack } from '@/types/assistantCredits/assistantCredits';

const fail = <T>(error: unknown): AssistantCreditsResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listAssistantPacks = async (client: SessionClient): Promise<AssistantCreditsResult<AssistantPack[]>> => {
  const response = await client.api.GET('/api/admin/agent-credit-packs');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
