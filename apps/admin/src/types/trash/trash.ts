export const TRASH_KINDS = ['owner', 'property', 'post'] as const;

export type TrashKind = (typeof TRASH_KINDS)[number];

export type TrashItem = {
  kind: TrashKind;
  id: string;
  recordNumber: string;
  title: string;
  status: string;
  deletedAt: string;
  deletedBy: string | null;
  deletedByName: string | null;
  deletionReason: string | null;
};

export type TableCount = { table: string; rows: number };

export type PurgeReport = { counts: TableCount[]; total: number; files: number; applied: boolean };

export type CleanupTarget = { code: string; matching: number };

export type CleanupScan = { prefix: string; targets: CleanupTarget[] };

export type TrashPage<T> = { items: T[]; total: number };

export type TrashResult<T> = { data: T | null; error: string | null };

export type TrashQuery = { kind: string; q: string; page: number; pageSize: number };
