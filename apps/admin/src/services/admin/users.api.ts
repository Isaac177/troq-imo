import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

export type AdminUserSummary = components['schemas']['AdminUserSummary'] & { avatarUrl?: string | null };
export type AdminUserDetail = components['schemas']['AdminUserDetail'];
export type AdminUserCounts = components['schemas']['AdminUserCounts'];
export type AdminUserList = components['schemas']['AdminUserList'];
export type PermissionCatalog = { permissions: { name: string; domain: string }[]; presets: { code: string; audience: string; permissions: string[] }[] };
export type UsersResult<T> = { data: T | null; error: string | null };

const fail = <T>(error: unknown): UsersResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listAdminUsers = async (client: SessionClient, role: string, search: string, page: number, pageSize: number): Promise<UsersResult<AdminUserList>> => {
  const response = await client.api.GET('/api/admin/users', { params: { query: { role, page, pageSize, ...(search ? { search } : {}) } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAdminUser = async (client: SessionClient, userId: string): Promise<UsersResult<AdminUserDetail>> => {
  const response = await client.api.GET('/api/admin/users/{userId}', { params: { path: { userId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const setAdminUserPermissions = async (client: SessionClient, userId: string, permissions: string[]): Promise<UsersResult<AdminUserDetail>> => {
  const response = await client.api.PUT('/api/admin/users/{userId}/platform-permissions', { params: { path: { userId } }, body: { permissions } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPermissionCatalog = async (client: SessionClient): Promise<UsersResult<PermissionCatalog>> => {
  const response = await client.api.GET('/api/public/permission-catalog');
  if (!response.data) return { data: null, error: 'INTERNAL_ERROR' };
  return { data: response.data.data, error: null };
};
