import type { components } from '@mungini/api';

export type AdminProperty = components['schemas']['AdminPropertyItem'] & { ownerLogoUrl?: string | null };
export type AdminPropertyDetail = components['schemas']['AdminPropertyDetail'];
export type RequestResult<T> = { data: T | null; error: string | null };
export type PropertyRevision = components['schemas']['RevisionSummary'];
