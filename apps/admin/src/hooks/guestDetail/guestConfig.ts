import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });
const owner = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'owner' } });

export const GUEST_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'stays', sections: ['reservations', 'payments', 'reviews', 'cases', 'messages'] },
  { key: 'behaviour', sections: ['favourites', 'views', 'searches', 'reports'] },
  { key: 'activity', sections: ['activityTimeline', 'activityVisits'] },
];

export const GUEST_SECTIONS: SectionDef[] = [
  { key: 'reservations', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('state', 'status'), c('property', 'text', 'md'), c('totalAmount', 'money', 'sm'), c('createdAt', 'datetime')] },
  { key: 'payments', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('paymentRef', 'text', 'md'), c('state', 'status'), c('totalAmount', 'money'), c('cancellationCharge', 'money', 'lg'), c('createdAt', 'datetime', 'sm')] },
  { key: 'reviews', columns: [c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), c('reply', 'text', 'lg'), c('property', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'cases', columns: [c('recordNumber', 'record'), c('caseType'), c('reason', 'text', 'md'), c('state', 'status'), c('claimAmount', 'money', 'md'), c('createdAt', 'datetime'), c('closedAt', 'datetime', 'lg')] },
  { key: 'messages', columns: [c('reference', 'text', 'sm'), c('role', 'text', 'sm'), c('body'), c('createdAt', 'datetime')] },
  { key: 'favourites', columns: [c('title'), c('status', 'status', 'sm'), c('platform', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'views', columns: [c('title'), c('platform', 'text', 'sm'), c('views', 'number'), c('firstViewedAt', 'datetime', 'lg'), c('lastViewedAt', 'datetime')] },
  { key: 'searches', columns: [c('filters', 'json'), c('alerts', 'bool', 'sm'), c('createdAt', 'datetime')] },
  { key: 'reports', columns: [c('title'), c('reasonCode'), c('note', 'text', 'md'), c('status', 'status'), c('resolution', 'text', 'lg'), c('createdAt', 'datetime', 'sm')] },
  { key: 'activityTimeline', columns: [c('kind'), c('screen', 'text', 'sm'), c('title', 'text', 'md'), c('query', 'text', 'lg'), c('platform', 'text', 'lg'), c('occurredAt', 'datetime')] },
  { key: 'activityVisits', columns: [c('platform', 'text', 'sm'), c('events', 'number'), c('screens', 'number', 'sm'), c('durationSeconds', 'number', 'md'), c('startedAt', 'datetime', 'lg'), c('lastEventAt', 'datetime')] },
];

export const GUEST_CONFIG: RecordConfig = {
  namespace: 'adminGuestDetail',
  basePath: (id) => `/api/admin/guests/${id}`,
  groups: GUEST_GROUPS,
  sections: GUEST_SECTIONS,
  gates: { activity: 'analytics.read' },
};
