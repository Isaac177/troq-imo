import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

export type DashboardFigures = components['schemas']['DashboardFigures'];
export type PropertyView = components['schemas']['PropertyView'];
export type OwnerMembership = components['schemas']['OwnerMembership'];
export type MemberView = components['schemas']['MemberView'] & { avatarUrl?: string | null };
export type InvitationView = components['schemas']['InvitationView'];
export type ApplicationView = components['schemas']['ApplicationView'];
export type DocumentView = components['schemas']['OwnerDocumentView'];
export type PermissionView = components['schemas']['PermissionView'];
export type PresetView = components['schemas']['PresetView'];

export type Paged<T> = { items: T[]; total: number; page: number; pageSize: number };

export type Result<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): Result<T> => ({ data: null, error: apiErrorCode(error) });

export const ownerApi = (client: SessionClient) => ({
  async dashboard(ownerId: string, from: string, to: string): Promise<Result<DashboardFigures>> {
    const response = await client.api.GET('/api/owner/dashboard', { params: { query: { ownerId, from, to } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async properties(ownerId: string, page: number, pageSize: number, search: string): Promise<Result<Paged<PropertyView>>> {
    const response = await client.api.GET('/api/owner/properties', {
      params: { query: { ownerId, page, pageSize, ...(search ? { search } : {}) } },
    });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async owners(page: number, pageSize: number): Promise<Result<Paged<OwnerMembership>>> {
    const response = await client.api.GET('/api/owner/owners', { params: { query: { page, pageSize } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async members(ownerId: string, page: number, pageSize: number): Promise<Result<Paged<MemberView>>> {
    const response = await client.api.GET('/api/owner/owners/{ownerId}/members', { params: { path: { ownerId }, query: { page, pageSize } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async setPermissions(ownerId: string, userId: string, permissions: string[]): Promise<Result<MemberView>> {
    const response = await client.api.PUT('/api/owner/owners/{ownerId}/members/{userId}/permissions', {
      params: { path: { ownerId, userId } },
      body: { permissions },
    });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async removeMember(ownerId: string, userId: string): Promise<Result<null>> {
    const response = (await client.api.DELETE('/api/owner/owners/{ownerId}/members/{userId}', { params: { path: { ownerId, userId } } })) as { error?: unknown };
    if (response.error) return fail(response.error);
    return { data: null, error: null };
  },
  async invitations(ownerId: string, page: number, pageSize: number): Promise<Result<Paged<InvitationView>>> {
    const response = await client.api.GET('/api/owner/owners/{ownerId}/invitations', { params: { path: { ownerId }, query: { page, pageSize } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async invite(ownerId: string, email: string, permissions: string[]): Promise<Result<InvitationView>> {
    const response = await client.api.POST('/api/owner/owners/{ownerId}/invitations', { params: { path: { ownerId } }, body: { email, permissions } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async revokeInvitation(ownerId: string, invitationId: string): Promise<Result<null>> {
    const response = (await client.api.DELETE('/api/owner/owners/{ownerId}/invitations/{invitationId}', { params: { path: { ownerId, invitationId } } })) as { error?: unknown };
    if (response.error) return fail(response.error);
    return { data: null, error: null };
  },
  async catalog(): Promise<Result<{ permissions: PermissionView[]; presets: PresetView[] }>> {
    const response = await client.api.GET('/api/public/permission-catalog');
    if (!response.data) return { data: null, error: 'INTERNAL_ERROR' };
    return { data: response.data.data, error: null };
  },
  async myApplications(page: number, pageSize: number): Promise<Result<Paged<ApplicationView>>> {
    const response = await client.api.GET('/api/owner/applications', { params: { query: { page, pageSize } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async saveApplication(displayName: string, kind: string): Promise<Result<ApplicationView>> {
    const response = await client.api.POST('/api/owner/applications', { body: { displayName, kind } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async submitApplication(applicationId: string): Promise<Result<ApplicationView>> {
    const response = await client.api.POST('/api/owner/applications/{applicationId}/submit', { params: { path: { applicationId } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async withdrawApplication(applicationId: string): Promise<Result<ApplicationView>> {
    const response = await client.api.POST('/api/owner/applications/{applicationId}/withdraw', { params: { path: { applicationId } } });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async addDocument(applicationId: string, input: { kind: string; fileName: string; mimeType: string; contentBase64: string }): Promise<Result<DocumentView>> {
    const response = await client.api.POST('/api/owner/applications/{applicationId}/documents', { params: { path: { applicationId } }, body: input });
    if (response.error || !response.data) return fail(response.error);
    return { data: response.data.data, error: null };
  },
  async removeDocument(applicationId: string, documentId: string): Promise<Result<null>> {
    const response = (await client.api.DELETE('/api/owner/applications/{applicationId}/documents/{documentId}', { params: { path: { applicationId, documentId } } })) as { error?: unknown };
    if (response.error) return fail(response.error);
    return { data: null, error: null };
  },
});
