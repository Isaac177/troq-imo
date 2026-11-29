import type { components } from '@mungini/api';

type ApiSessionView = components['schemas']['SessionView'];

export type PermissionGrant = components['schemas']['PermissionGrantView'] & { ownerId?: string | null };
export type SessionView = Omit<ApiSessionView, 'permissions'> & { permissions: PermissionGrant[] };
export type TokenPair = components['schemas']['TokenResponse'];
export type SessionUser = components['schemas']['SessionUser'];
