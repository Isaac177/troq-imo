import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });
const owner = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'owner' } });

export const TRUST_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'history', sections: ['strikes', 'verifications', 'events'] },
  { key: 'seller', sections: ['posts', 'reportsAgainst', 'outcomes'] },
  { key: 'audit', sections: ['audit'] },
];

export const TRUST_SECTIONS: SectionDef[] = [
  { key: 'strikes', columns: [c('reasonCode'), c('note', 'text', 'md'), c('listingId', 'text', 'lg'), c('expiresAt', 'datetime', 'md'), c('revokedAt', 'datetime', 'md'), user('revokedByName', 'revokedById', 'lg'), user('createdByName', 'createdById', 'lg'), c('createdAt', 'datetime')] },
  { key: 'verifications', columns: [c('level'), c('note', 'text', 'md'), user('createdByName', 'createdById'), c('createdAt', 'datetime')] },
  { key: 'events', columns: [c('kind'), c('reasonCode', 'text', 'sm'), c('level', 'text', 'md'), c('note', 'text', 'lg'), user('createdByName', 'createdById', 'md'), c('createdAt', 'datetime')] },
  { key: 'posts', columns: [c('recordNumber', 'record'), c('title'), c('status', 'status'), c('listingType', 'text', 'md'), c('reports', 'number', 'sm'), c('flagged', 'number', 'sm'), c('createdAt', 'datetime', 'lg'), c('deletedAt', 'datetime', 'lg')] },
  { key: 'reportsAgainst', columns: [c('title'), user('reporterName', 'reporterId', 'md'), c('reasonCode'), c('note', 'text', 'lg'), c('status', 'status'), c('resolution', 'text', 'lg'), c('createdAt', 'datetime', 'sm'), c('resolvedAt', 'datetime', 'lg')] },
  { key: 'outcomes', columns: [c('title'), c('outcome', 'status'), c('flags', 'json', 'md'), c('runAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const TRUST_CONFIG: RecordConfig = {
  namespace: 'adminTrustDetail',
  basePath: (id) => `/api/admin/trust/owners/${id}`,
  groups: TRUST_GROUPS,
  sections: TRUST_SECTIONS,
  gates: { audit: 'audit.read' },
};
