import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { PropertyView, RequestResult } from './properties.api';

export const getProperty = async (client: SessionClient, propertyId: string): Promise<RequestResult<PropertyView>> => {
  const response = await client.api.GET('/api/owner/properties/{propertyId}', { params: { path: { propertyId } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error), blockers: [] };
  return { data: response.data.data, error: null, blockers: [] };
};

export type PropertyActivity = { id: string; action: string; resourceType: string; resourceId: string; byYou: boolean; reason?: string | null; createdAt: string };

export const listPropertyActivity = async (client: SessionClient, propertyId: string, page: number, pageSize: number): Promise<RequestResult<{ items: PropertyActivity[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/properties/{propertyId}/activity', { params: { path: { propertyId }, query: { page, pageSize } } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error), blockers: [] };
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null, blockers: [] };
};
