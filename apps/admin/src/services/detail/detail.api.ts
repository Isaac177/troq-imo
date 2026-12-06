import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { DetailOverview, DetailResult, SectionPage } from '@/types/detail/detail';

const fail = <T>(error: unknown): DetailResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getOverview = async <R>(client: SessionClient, base: string): Promise<DetailResult<DetailOverview<R>>> => {
  const response = await extendedApi(client).GET<DetailOverview<R>>(`${base}/overview`);
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getSection = async (client: SessionClient, base: string, key: string, page: number, pageSize: number): Promise<DetailResult<SectionPage>> => {
  const response = await extendedApi(client).GET<SectionPage>(`${base}/sections/${key}`, { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
