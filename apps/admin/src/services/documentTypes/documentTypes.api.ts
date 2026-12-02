import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { DocumentType, DocumentTypeBody, DocumentTypeQuery, PagedResult, RequestResult } from '@/types/documentTypes/documentTypes';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listDocumentTypes = async (client: SessionClient, query: DocumentTypeQuery): Promise<RequestResult<PagedResult<DocumentType>>> => {
  const response = await client.api.GET('/api/admin/property-document-types', {
    params: {
      query: {
        page: query.page,
        pageSize: query.pageSize,
        ...(query.search.trim() ? { search: query.search.trim() } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createDocumentType = async (client: SessionClient, body: DocumentTypeBody): Promise<RequestResult<DocumentType>> => {
  const response = await client.api.POST('/api/admin/property-document-types', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const updateDocumentType = async (client: SessionClient, code: string, body: DocumentTypeBody): Promise<RequestResult<DocumentType>> => {
  const response = await client.api.PATCH('/api/admin/property-document-types/{code}', { params: { path: { code } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
