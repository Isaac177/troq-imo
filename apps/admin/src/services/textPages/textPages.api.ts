import { apiErrorCode, extendedApi, type SessionClient } from '@mungini/session';
import type { RequestResult, TextPageDraft, TextPagePage, TextPageView } from '@/types/textPages/textPages';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listTextPages = async (client: SessionClient, page: number, pageSize: number): Promise<RequestResult<TextPagePage>> => {
  const response = await extendedApi(client).GET<TextPagePage>('/api/admin/text-pages', { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateTextPage = async (client: SessionClient, slug: string, input: TextPageDraft): Promise<RequestResult<TextPageView>> => {
  const response = await extendedApi(client).PUT<TextPageView>(`/api/admin/text-pages/${slug}`, { body: input });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');
