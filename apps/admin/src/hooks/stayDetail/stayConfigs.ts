import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });

export const RESERVATION_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'stay', sections: ['items', 'guests', 'assignments', 'stayRecords', 'tasks'] },
  { key: 'communication', sections: ['messages', 'amendments'] },
  { key: 'followUp', sections: ['cases', 'reviews'] },
  { key: 'audit', sections: ['audit'] },
];

export const RESERVATION_SECTIONS: SectionDef[] = [
  { key: 'items', columns: [c('unitType'), c('unit', 'text', 'sm'), c('quantity', 'number', 'md'), c('adults', 'number', 'lg'), c('children', 'number', 'lg'), c('checkIn', 'date'), c('checkOut', 'date'), c('subtotal', 'money', 'sm')] },
  { key: 'guests', columns: [c('name'), c('role', 'code', 'sm'), c('phone', 'text', 'md'), c('email', 'text', 'lg'), c('retainUntil', 'date', 'lg'), c('anonymizedAt', 'datetime', 'lg')] },
  { key: 'assignments', columns: [c('unit'), c('startDate', 'date'), c('endDate', 'date'), c('reason', 'text', 'md'), user('actorName', 'actorId', 'lg'), c('createdAt', 'datetime', 'lg'), c('releasedAt', 'datetime', 'md')] },
  { key: 'stayRecords', columns: [c('unit'), c('arrivedAt', 'datetime'), c('departedAt', 'datetime'), c('exceptions', 'json', 'lg'), user('authorizedByName', 'authorizedById', 'md')] },
  { key: 'tasks', columns: [c('recordNumber', 'record'), c('taskType', 'code'), c('state', 'status'), c('priority', 'code', 'sm'), user('assigneeName', 'assigneeId', 'md'), c('createdAt', 'datetime', 'lg'), c('completedAt', 'datetime', 'lg')] },
  { key: 'messages', columns: [c('role', 'code', 'sm'), user('userName', 'userId', 'md'), c('body'), c('createdAt', 'datetime')] },
  { key: 'amendments', columns: [c('recordNumber', 'record'), c('state', 'status'), c('deltaAmount', 'money'), c('expiresAt', 'datetime', 'md'), c('createdAt', 'datetime', 'sm'), c('respondedAt', 'datetime', 'lg')] },
  { key: 'cases', columns: [c('recordNumber', 'record'), c('caseType', 'code'), c('state', 'status'), c('reason', 'text', 'md'), c('claimAmount', 'money', 'md'), c('createdAt', 'datetime', 'sm'), c('closedAt', 'datetime', 'lg')] },
  { key: 'reviews', columns: [c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), c('reply', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const RESERVATION_CONFIG: RecordConfig = {
  namespace: 'adminReservationDetail',
  basePath: (id) => `/api/admin/reservations/${id}`,
  groups: RESERVATION_GROUPS,
  sections: RESERVATION_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CASE_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'file', sections: ['evidence', 'statements', 'decisions', 'messages'] },
  { key: 'related', sections: ['siblingCases'] },
  { key: 'audit', sections: ['audit'] },
];

export const CASE_SECTIONS: SectionDef[] = [
  { key: 'evidence', columns: [c('fileName'), c('mimeType', 'text', 'lg'), c('sizeBytes', 'number', 'md'), user('addedByName', 'addedById', 'md'), c('createdAt', 'datetime')] },
  { key: 'statements', columns: [c('recordNumber', 'record'), c('party', 'code', 'sm'), c('body'), user('recordedByName', 'recordedById', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'decisions', columns: [c('decision', 'status'), c('approvedAmount', 'money'), c('reasonCode', 'text', 'md'), user('decidedByName', 'decidedById', 'lg'), c('payoutState', 'status', 'sm'), c('payoutRef', 'text', 'lg'), c('decidedAt', 'datetime', 'md')] },
  { key: 'messages', columns: [c('role', 'code', 'sm'), user('userName', 'userId', 'md'), c('body'), c('createdAt', 'datetime')] },
  { key: 'siblingCases', columns: [c('recordNumber', 'record'), c('caseType', 'code'), c('state', 'status'), c('claimAmount', 'money', 'md'), c('createdAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const CASE_CONFIG: RecordConfig = {
  namespace: 'adminCaseDetail',
  basePath: (id) => `/api/admin/cases/${id}`,
  groups: CASE_GROUPS,
  sections: CASE_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CLAIM_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'claim', sections: ['statements', 'evidence', 'decisions', 'messages'] },
  { key: 'audit', sections: ['audit'] },
];

export const CLAIM_CONFIG: RecordConfig = {
  namespace: 'adminClaimDetail',
  basePath: (id) => `/api/admin/claims/${id}`,
  groups: CLAIM_GROUPS,
  sections: CASE_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const REVIEW_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'related', sections: ['guestReviews', 'propertyReviews'] },
  { key: 'audit', sections: ['audit'] },
];

export const REVIEW_SECTIONS: SectionDef[] = [
  { key: 'guestReviews', columns: [c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), c('property', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'propertyReviews', columns: [c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), user('guestName', 'guestId', 'md'), c('createdAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const REVIEW_CONFIG: RecordConfig = {
  namespace: 'adminReviewDetail',
  basePath: (id) => `/api/admin/reviews/${id}`,
  groups: REVIEW_GROUPS,
  sections: REVIEW_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const TASK_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'related', sections: ['propertyTasks', 'unitTasks'] },
  { key: 'audit', sections: ['audit'] },
];

export const TASK_SECTIONS: SectionDef[] = [
  { key: 'propertyTasks', columns: [c('recordNumber', 'record'), c('taskType', 'code'), c('state', 'status'), c('priority', 'code', 'sm'), user('assigneeName', 'assigneeId', 'md'), c('createdAt', 'datetime', 'lg'), c('completedAt', 'datetime', 'lg')] },
  { key: 'unitTasks', columns: [c('recordNumber', 'record'), c('taskType', 'code'), c('state', 'status'), c('priority', 'code', 'sm'), c('createdAt', 'datetime', 'md'), c('completedAt', 'datetime', 'lg')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const TASK_CONFIG: RecordConfig = {
  namespace: 'adminTaskDetail',
  basePath: (id) => `/api/admin/tasks/${id}`,
  groups: TASK_GROUPS,
  sections: TASK_SECTIONS,
  gates: { audit: 'audit.read' },
};
