import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { CleanupScan, PurgeReport, TrashItem, TrashPage, TrashQuery, TrashResult } from '@/types/trash/trash';

const fail = <T>(error: unknown): TrashResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listTrash = async (client: SessionClient, query: TrashQuery): Promise<TrashResult<TrashPage<TrashItem>>> => {
  const params = { page: query.page, pageSize: query.pageSize, ...(query.kind ? { kind: query.kind } : {}), ...(query.q ? { q: query.q } : {}) };
  const response = await extendedApi(client).GET<TrashPage<TrashItem>>('/api/admin/trash', { params: { query: params } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const softDelete = async (client: SessionClient, kind: string, id: string, reason: string): Promise<TrashResult<{ status: string }>> => {
  const response = await extendedApi(client).POST<{ status: string }>('/api/admin/trash/{kind}/{id}', { params: { path: { kind, id } }, body: { reason } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const restoreTrash = async (client: SessionClient, kind: string, id: string): Promise<TrashResult<{ status: string }>> => {
  const response = await extendedApi(client).POST<{ status: string }>('/api/admin/trash/{kind}/{id}/restore', { params: { path: { kind, id } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const purgeTrash = async (client: SessionClient, kind: string, id: string, reason: string, dryRun: boolean): Promise<TrashResult<PurgeReport>> => {
  const response = await extendedApi(client).POST<PurgeReport>('/api/admin/trash/{kind}/{id}/purge', {
    params: { path: { kind, id } },
    body: { dryRun, ...(reason ? { reason } : {}) },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const scanCleanup = async (client: SessionClient, prefix: string): Promise<TrashResult<CleanupScan>> => {
  const response = await extendedApi(client).GET<CleanupScan>('/api/admin/data-cleanup/scan', { params: { query: prefix ? { prefix } : {} } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const runCleanup = async (client: SessionClient, prefix: string, targets: string[], dryRun: boolean): Promise<TrashResult<PurgeReport>> => {
  const response = await extendedApi(client).POST<PurgeReport>(dryRun ? '/api/admin/data-cleanup/preview' : '/api/admin/data-cleanup/run', { body: { prefix, targets } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
