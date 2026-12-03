import type { HostPostAction } from '@/types/host/posts';

const byStatus: Record<string, HostPostAction[]> = {
  DRAFT: ['submit', 'remove'],
  CHANGES_REQUESTED: ['submit', 'remove'],
  PENDING: ['remove'],
  LIVE: ['pause', 'remove'],
  PAUSED: ['resume', 'remove'],
  EXPIRED: ['renew', 'remove'],
  REJECTED: ['remove'],
  REMOVED: [],
};

export const allowedActions = (status: string): HostPostAction[] => byStatus[status] ?? [];

export const canEdit = (status: string): boolean => ['DRAFT', 'CHANGES_REQUESTED', 'PAUSED', 'LIVE'].includes(status);

export const statusFilters = ['DRAFT', 'PENDING', 'LIVE', 'CHANGES_REQUESTED', 'PAUSED', 'EXPIRED', 'REJECTED'] as const;

export const needsConfirm = (action: HostPostAction): boolean => action === 'remove' || action === 'pause';
