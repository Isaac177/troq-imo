import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { RankingSetting, RequestResult } from '@/types/searchRanking/searchRanking';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listRankingSettings = async (client: SessionClient): Promise<RequestResult<RankingSetting[]>> => {
  const response = await client.api.GET('/api/admin/listing-ranking');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const saveRankingSettings = async (client: SessionClient, values: Record<string, number>): Promise<RequestResult<RankingSetting[]>> => {
  const response = await client.api.PUT('/api/admin/listing-ranking', { body: { values } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
