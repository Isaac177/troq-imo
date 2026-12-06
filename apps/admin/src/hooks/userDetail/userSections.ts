import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const owner = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'owner' } });
const user = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'user' } });

export const USER_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'access', sections: ['memberships', 'grants', 'overrides', 'applications', 'jobApplications', 'transfers', 'agreements', 'invitations', 'statusHistory'] },
  { key: 'business', sections: ['ownerPosts', 'reservations', 'reviews'] },
  { key: 'messaging', sections: ['conversations', 'messages', 'threads', 'notifications', 'deliveries'] },
  { key: 'trust', sections: ['postReportsFiled', 'chatReportsFiled', 'chatReportsReceived'] },
  { key: 'activity', sections: ['activityDevices', 'activityViews', 'activityFavourites', 'activityFollowing', 'activityReveals', 'activitySearches', 'activityLogins', 'activitySessions', 'activityResumeViews', 'activityTimeline', 'activityScreens', 'activityTerms', 'activityVisits'] },
  { key: 'audit', sections: ['audit', 'auditActions'] },
];

export const USER_SECTIONS: SectionDef[] = [
  { key: 'memberships', columns: [owner('ownerName', 'ownerId'), c('isPrimary', 'bool', 'sm'), c('status', 'status'), c('createdAt', 'datetime', 'md'), c('removedAt', 'datetime', 'lg')] },
  { key: 'grants', columns: [c('permission'), c('scopeType', 'text', 'sm'), owner('ownerName', 'ownerId'), c('expiresAt', 'datetime', 'md'), c('createdAt', 'datetime', 'md')] },
  { key: 'overrides', columns: [c('permission'), c('effect', 'status'), c('scopeType', 'text', 'md'), owner('ownerName', 'ownerId'), c('createdAt', 'datetime', 'md')] },
  { key: 'applications', columns: [c('recordNumber', 'record'), c('displayName'), c('kind', 'text', 'md'), c('status', 'status'), c('reasonCode', 'text', 'lg'), c('submittedAt', 'datetime', 'md'), c('decidedAt', 'datetime', 'lg')] },
  { key: 'jobApplications', columns: [c('title'), c('status', 'status'), c('message', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'transfers', columns: [owner('ownerName', 'ownerId'), c('fromName'), c('toName'), c('status', 'status'), c('requestedAt', 'datetime', 'md')] },
  { key: 'agreements', columns: [c('ownerName'), c('versionId', 'text', 'md'), c('acceptedAt', 'datetime')] },
  { key: 'invitations', columns: [owner('ownerName', 'ownerId'), c('email', 'text', 'sm'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'statusHistory', columns: [c('ownerName'), c('status', 'status'), c('reasonCode', 'text', 'sm'), c('createdAt', 'datetime')] },
  { key: 'ownerPosts', columns: [c('recordNumber', 'record'), c('title'), owner('ownerName', 'ownerId'), c('status', 'status'), c('priceCdf', 'money', 'md'), c('priceUsd', 'usd', 'md'), c('createdAt', 'datetime', 'lg')] },
  { key: 'reservations', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('property'), c('state', 'status'), c('totalAmount', 'money', 'sm'), c('createdAt', 'datetime', 'md')] },
  { key: 'reviews', columns: [c('rating', 'number'), c('comment'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'conversations', columns: [c('recordNumber', 'record'), c('kind'), c('subjectType', 'text', 'md'), c('status', 'status'), c('lastMessageAt', 'datetime', 'md'), c('createdAt', 'datetime', 'lg')] },
  { key: 'messages', columns: [c('body'), c('kind', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'threads', columns: [c('title'), owner('ownerName', 'ownerId'), c('createdAt', 'datetime', 'md'), c('lastMessageAt', 'datetime')] },
  { key: 'notifications', columns: [c('title'), c('type', 'text', 'md'), c('category', 'text', 'lg'), c('priority', 'text', 'lg'), c('readAt', 'datetime', 'sm'), c('createdAt', 'datetime')] },
  { key: 'deliveries', columns: [c('channel'), c('state', 'status'), c('attempts', 'number', 'sm'), c('lastError', 'text', 'lg'), c('createdAt', 'datetime'), c('doneAt', 'datetime', 'md')] },
  { key: 'postReportsFiled', columns: [c('title'), c('reasonCode'), c('note', 'text', 'lg'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'chatReportsFiled', columns: [user('reportedName', 'reportedId'), c('reasonCode'), c('note', 'text', 'lg'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'chatReportsReceived', columns: [user('reporterName', 'reporterId'), c('reasonCode'), c('note', 'text', 'lg'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'activityDevices', columns: [c('platform'), c('deviceKind', 'text', 'md'), c('appVersion', 'text', 'md'), c('locale', 'text', 'lg'), c('push', 'bool', 'sm'), c('firstSeenAt', 'datetime', 'lg'), c('lastSeenAt', 'datetime'), c('linkedAt', 'datetime', 'lg')] },
  { key: 'activityViews', columns: [c('title'), c('platform', 'text', 'sm'), c('views', 'number'), c('firstViewedAt', 'datetime', 'lg'), c('lastViewedAt', 'datetime')] },
  { key: 'activityFavourites', columns: [c('title'), c('status', 'status', 'sm'), c('platform', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'activityFollowing', columns: [owner('ownerName', 'ownerId'), c('createdAt', 'datetime')] },
  { key: 'activityReveals', columns: [c('title'), c('revealedAt', 'datetime')] },
  { key: 'activitySearches', columns: [c('filters', 'json'), c('alerts', 'bool', 'sm'), c('createdAt', 'datetime')] },
  { key: 'activityLogins', columns: [c('success', 'bool'), c('attemptedAt', 'datetime')] },
  { key: 'activitySessions', columns: [c('createdAt', 'datetime'), c('expiresAt', 'datetime', 'sm'), c('revokedAt', 'datetime')] },
  { key: 'activityResumeViews', columns: [c('listingId', 'text', 'sm'), c('viewedAt', 'datetime')] },
  { key: 'activityTimeline', columns: [c('kind'), c('screen', 'text', 'sm'), c('title', 'text', 'md'), c('query', 'text', 'lg'), c('platform', 'text', 'lg'), c('occurredAt', 'datetime')] },
  { key: 'activityScreens', columns: [c('screen'), c('views', 'number'), c('visits', 'number', 'sm'), c('lastViewedAt', 'datetime')] },
  { key: 'activityTerms', columns: [c('term'), c('searches', 'number'), c('lastSearchedAt', 'datetime')] },
  { key: 'activityVisits', columns: [c('platform', 'text', 'sm'), c('events', 'number'), c('screens', 'number', 'sm'), c('durationSeconds', 'number', 'md'), c('startedAt', 'datetime', 'lg'), c('lastEventAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
  { key: 'auditActions', columns: [c('action'), c('resourceType', 'text', 'sm'), c('resourceId', 'text', 'md'), c('reason', 'text', 'lg'), c('createdAt', 'datetime')] },
];
