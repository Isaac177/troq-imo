import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import { fileToBase64 } from '@/utils/catalogImages/imageFile';
import type { ImageTarget } from '@/types/catalogImages/catalogImages';
import type { RequestResult } from '@/types/categories/categories';

type ImageResult = RequestResult<{ url?: string | null }>;

const failure = (error: unknown): ImageResult => ({ data: null, error: apiErrorCode(error) });

export const setCatalogImage = async (client: SessionClient, target: ImageTarget, id: string, file: File): Promise<ImageResult> => {
  const body = { mimeType: file.type, content: await fileToBase64(file) };
  const response = target === 'category'
    ? await client.api.PUT('/api/admin/categories/{categoryId}/image', { params: { path: { categoryId: id } }, body })
    : await client.api.PUT('/api/admin/property-types/{code}/image', { params: { path: { code: id } }, body });
  if (response.error || !response.data) return failure(response.error);
  return { data: response.data.data, error: null };
};

export const removeCatalogImage = async (client: SessionClient, target: ImageTarget, id: string): Promise<ImageResult> => {
  const response = target === 'category'
    ? await client.api.DELETE('/api/admin/categories/{categoryId}/image', { params: { path: { categoryId: id } } })
    : await client.api.DELETE('/api/admin/property-types/{code}/image', { params: { path: { code: id } } });
  if (response.error || !response.data) return failure(response.error);
  return { data: response.data.data, error: null };
};
