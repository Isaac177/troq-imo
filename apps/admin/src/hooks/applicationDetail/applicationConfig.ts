import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });
const owner = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'owner' } });

export const APPLICATION_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'documents', sections: ['documents'] },
  { key: 'applicant', sections: ['applicantHistory', 'applicantOwners'] },
  { key: 'business', sections: ['createdOwner', 'ownerMembers', 'statusHistory'] },
  { key: 'audit', sections: ['audit'] },
];

export const APPLICATION_SECTIONS: SectionDef[] = [
  { key: 'documents', columns: [c('kind'), c('fileName'), c('mimeType', 'text', 'lg'), c('sizeBytes', 'number', 'lg'), c('status', 'status'), c('reasonCode', 'text', 'md'), user('reviewerName', 'reviewerId', 'lg'), c('createdAt', 'datetime', 'md'), c('reviewedAt', 'datetime', 'lg')] },
  { key: 'applicantHistory', columns: [c('recordNumber', 'record'), c('displayName'), c('kind', 'text', 'md'), c('status', 'status'), c('reasonCode', 'text', 'lg'), c('submittedAt', 'datetime', 'md'), c('decidedAt', 'datetime', 'lg')] },
  { key: 'applicantOwners', columns: [c('recordNumber', 'record'), owner('displayName', 'id'), c('kind', 'text', 'md'), c('status', 'status'), c('isPrimary', 'bool', 'sm'), c('createdAt', 'datetime', 'lg')] },
  { key: 'createdOwner', columns: [c('recordNumber', 'record'), owner('displayName', 'id'), c('kind', 'text', 'md'), c('status', 'status'), c('createdAt', 'datetime', 'md'), c('deletedAt', 'datetime', 'lg')] },
  { key: 'ownerMembers', columns: [user('userName', 'userId'), c('isPrimary', 'bool', 'sm'), c('status', 'status'), c('createdAt', 'datetime', 'md'), c('removedAt', 'datetime', 'lg')] },
  { key: 'statusHistory', columns: [c('status', 'status'), c('reasonCode'), user('actorName', 'actorId'), c('createdAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const APPLICATION_CONFIG: RecordConfig = {
  namespace: 'adminApplicationDetail',
  basePath: (id) => `/api/admin/owner-applications/${id}`,
  groups: APPLICATION_GROUPS,
  sections: APPLICATION_SECTIONS,
  gates: { audit: 'audit.read' },
};
