import { apiErrorCode, extendedApi } from '@mungini/session';
import type { SessionClient } from '@mungini/session';
import { ownerApi } from '@/services/owner/owner.api';
import type { MemberView, Paged, PropertyView } from '@/services/owner/owner.api';
import type { CityView, OwnerAgreementView, PropertyGrantView, TransferView } from '@/types/team/team';

export type TeamResult<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): TeamResult<T> => ({ data: null, error: apiErrorCode(error) });

const unwrap = <T>(response: { data?: { data: T }; error?: unknown }): TeamResult<T> => {
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPropertyGrants = async (client: SessionClient, ownerId: string): Promise<TeamResult<PropertyGrantView[]>> => {
  const api = extendedApi(client);
  const response = await api.GET<PropertyGrantView[]>('/api/owner/owners/{ownerId}/property-grants', { params: { path: { ownerId } } });
  return unwrap(response);
};

export const savePropertyGrants = async (
  client: SessionClient,
  ownerId: string,
  userId: string,
  propertyId: string,
  permissions: string[],
): Promise<TeamResult<PropertyGrantView[]>> => {
  const api = extendedApi(client);
  const response = await api.PUT<PropertyGrantView[]>('/api/owner/owners/{ownerId}/members/{userId}/property-grants', {
    params: { path: { ownerId, userId } },
    body: { propertyId, permissions },
  });
  return unwrap(response);
};

export const getAgreement = async (client: SessionClient, ownerId: string): Promise<TeamResult<OwnerAgreementView>> => {
  const api = extendedApi(client);
  const response = await api.GET<OwnerAgreementView>('/api/owner/owners/{ownerId}/agreement', { params: { path: { ownerId } } });
  return unwrap(response);
};

export const acceptAgreement = async (client: SessionClient, ownerId: string, versionId: string): Promise<TeamResult<OwnerAgreementView>> => {
  const api = extendedApi(client);
  const response = await api.POST<OwnerAgreementView>('/api/owner/owners/{ownerId}/agreement/{versionId}/accept', {
    params: { path: { ownerId, versionId } },
  });
  return unwrap(response);
};

export const listTransfers = async (client: SessionClient, ownerId: string): Promise<TeamResult<TransferView[]>> => {
  const api = extendedApi(client);
  const response = await api.GET<TransferView[]>('/api/owner/owners/{ownerId}/transfers', { params: { path: { ownerId } } });
  return unwrap(response);
};

export const createTransfer = async (client: SessionClient, ownerId: string, toUserId: string, expiresInDays: number): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/owner/owners/{ownerId}/transfers', {
    params: { path: { ownerId } },
    body: { toUserId, expiresInDays },
  });
  return unwrap(response);
};

export const acceptTransfer = async (client: SessionClient, ownerId: string, transferId: string): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/owner/owners/{ownerId}/transfers/{transferId}/accept', {
    params: { path: { ownerId, transferId } },
  });
  return unwrap(response);
};

export const cancelTransfer = async (client: SessionClient, ownerId: string, transferId: string): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/owner/owners/{ownerId}/transfers/{transferId}/cancel', {
    params: { path: { ownerId, transferId } },
  });
  return unwrap(response);
};

export const listPropertyOptions = (client: SessionClient, ownerId: string): Promise<TeamResult<Paged<PropertyView>>> => ownerApi(client).properties(ownerId, 1, 100, '');

export const listTeamMembers = (client: SessionClient, ownerId: string): Promise<TeamResult<Paged<MemberView>>> => ownerApi(client).members(ownerId, 1, 100);

export const listCities = async (client: SessionClient): Promise<TeamResult<CityView[]>> => {
  const { data, error } = await client.api.GET('/api/public/cities');
  if (error || !data) return fail(error);
  return { data: data.data, error: null };
};
