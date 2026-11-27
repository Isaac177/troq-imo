import { apiErrorCode, extendedApi } from '@mungini/session';
import type { SessionClient } from '@mungini/session';
import { hostApi } from '@/services/host/host.api';
import type { MemberView, Paged, PropertyView } from '@/services/host/host.api';
import type { CityView, HostAgreementView, PropertyGrantView, TransferView } from '@/types/team/team';

export type TeamResult<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): TeamResult<T> => ({ data: null, error: apiErrorCode(error) });

const unwrap = <T>(response: { data?: { data: T }; error?: unknown }): TeamResult<T> => {
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listPropertyGrants = async (client: SessionClient, hostId: string): Promise<TeamResult<PropertyGrantView[]>> => {
  const api = extendedApi(client);
  const response = await api.GET<PropertyGrantView[]>('/api/host/hosts/{hostId}/property-grants', { params: { path: { hostId } } });
  return unwrap(response);
};

export const savePropertyGrants = async (
  client: SessionClient,
  hostId: string,
  userId: string,
  propertyId: string,
  permissions: string[],
): Promise<TeamResult<PropertyGrantView[]>> => {
  const api = extendedApi(client);
  const response = await api.PUT<PropertyGrantView[]>('/api/host/hosts/{hostId}/members/{userId}/property-grants', {
    params: { path: { hostId, userId } },
    body: { propertyId, permissions },
  });
  return unwrap(response);
};

export const getAgreement = async (client: SessionClient, hostId: string): Promise<TeamResult<HostAgreementView>> => {
  const api = extendedApi(client);
  const response = await api.GET<HostAgreementView>('/api/host/hosts/{hostId}/agreement', { params: { path: { hostId } } });
  return unwrap(response);
};

export const acceptAgreement = async (client: SessionClient, hostId: string, versionId: string): Promise<TeamResult<HostAgreementView>> => {
  const api = extendedApi(client);
  const response = await api.POST<HostAgreementView>('/api/host/hosts/{hostId}/agreement/{versionId}/accept', {
    params: { path: { hostId, versionId } },
  });
  return unwrap(response);
};

export const listTransfers = async (client: SessionClient, hostId: string): Promise<TeamResult<TransferView[]>> => {
  const api = extendedApi(client);
  const response = await api.GET<TransferView[]>('/api/host/hosts/{hostId}/transfers', { params: { path: { hostId } } });
  return unwrap(response);
};

export const createTransfer = async (client: SessionClient, hostId: string, toUserId: string, expiresInDays: number): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/host/hosts/{hostId}/transfers', {
    params: { path: { hostId } },
    body: { toUserId, expiresInDays },
  });
  return unwrap(response);
};

export const acceptTransfer = async (client: SessionClient, hostId: string, transferId: string): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/host/hosts/{hostId}/transfers/{transferId}/accept', {
    params: { path: { hostId, transferId } },
  });
  return unwrap(response);
};

export const cancelTransfer = async (client: SessionClient, hostId: string, transferId: string): Promise<TeamResult<TransferView>> => {
  const api = extendedApi(client);
  const response = await api.POST<TransferView>('/api/host/hosts/{hostId}/transfers/{transferId}/cancel', {
    params: { path: { hostId, transferId } },
  });
  return unwrap(response);
};

export const listPropertyOptions = (client: SessionClient, hostId: string): Promise<TeamResult<Paged<PropertyView>>> => hostApi(client).properties(hostId, 1, 100, '');

export const listTeamMembers = (client: SessionClient, hostId: string): Promise<TeamResult<Paged<MemberView>>> => hostApi(client).members(hostId, 1, 100);

export const listCities = async (client: SessionClient): Promise<TeamResult<CityView[]>> => {
  const { data, error } = await client.api.GET('/api/public/cities');
  if (error || !data) return fail(error);
  return { data: data.data, error: null };
};
