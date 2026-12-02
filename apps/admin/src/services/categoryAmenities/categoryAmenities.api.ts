import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { CategoryAmenities, RequestResult } from '@/types/categoryAmenities/categoryAmenities';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getCategoryAmenities = async (client: SessionClient, categoryId: string): Promise<RequestResult<CategoryAmenities>> => {
  const response = await client.api.GET('/api/admin/categories/{categoryId}/amenities', { params: { path: { categoryId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setCategoryAmenities = async (client: SessionClient, categoryId: string, codes: string[]): Promise<RequestResult<CategoryAmenities>> => {
  const response = await client.api.PUT('/api/admin/categories/{categoryId}/amenities', { params: { path: { categoryId } }, body: { codes } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
