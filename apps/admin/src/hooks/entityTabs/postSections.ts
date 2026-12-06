import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { FigureDef } from './useEntityTabs';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'user' } });

export const POST_GROUPS: TabGroup[] = [
  { key: 'content', sections: ['translations', 'attributes', 'media'] },
  { key: 'moderation', sections: ['revisions', 'checks', 'reports', 'trustEvents'] },
  { key: 'conversations', sections: ['threads', 'messages', 'reveals', 'applications'] },
  { key: 'promotion', sections: ['promotions'] },
  { key: 'activity', sections: ['activityViewers', 'activityFavourites', 'activityDaily', 'activityEvents'] },
  { key: 'audit', sections: ['audit'] },
];

export const POST_GATES: Record<string, string> = { activity: 'analytics.read', audit: 'audit.read' };

export const POST_FIGURES: FigureDef[] = [
  { key: 'media', kind: 'number' }, { key: 'views', kind: 'number' }, { key: 'visitors', kind: 'number' }, { key: 'favourites', kind: 'number' },
  { key: 'threads', kind: 'number' }, { key: 'messages', kind: 'number' }, { key: 'reveals', kind: 'number' }, { key: 'reports', kind: 'number' },
  { key: 'openReports', kind: 'number' }, { key: 'revisions', kind: 'number' }, { key: 'promotions', kind: 'number' },
];

export const POST_SECTIONS: SectionDef[] = [
  { key: 'translations', columns: [c('locale'), c('title'), c('description', 'text', 'md'), c('origin', 'text', 'sm'), c('reviewedAt', 'datetime', 'lg'), c('updatedAt', 'datetime', 'md')] },
  { key: 'attributes', columns: [c('attribute'), c('valueText'), c('valueNumber', 'number', 'sm'), c('valueBool', 'bool', 'md'), c('status', 'status', 'lg')] },
  { key: 'media', columns: [c('position', 'number'), c('fileName'), c('isCover', 'bool', 'sm'), c('mimeType', 'text', 'lg'), c('sizeBytes', 'number', 'md'), c('width', 'number', 'lg'), c('height', 'number', 'lg'), c('status', 'status'), c('processing', 'status', 'md')] },
  { key: 'revisions', columns: [c('recordNumber', 'record'), c('status', 'status'), c('listingType', 'text', 'lg'), c('priceCdf', 'money', 'sm'), c('priceUsd', 'usd', 'sm'), user('proposedByName', 'proposedById'), user('decidedByName', 'decidedById'), c('reasonCode', 'text', 'lg'), c('submittedAt', 'datetime', 'md'), c('decidedAt', 'datetime', 'md')] },
  { key: 'checks', columns: [c('outcome', 'status'), c('flags', 'json'), c('runAt', 'datetime')] },
  { key: 'reports', columns: [user('reporterName', 'reporterId'), c('reasonCode'), c('note', 'text', 'md'), c('status', 'status'), c('resolution', 'text', 'lg'), user('resolvedByName', 'resolvedById'), c('createdAt', 'datetime', 'md')] },
  { key: 'trustEvents', columns: [c('kind'), c('reasonCode', 'text', 'sm'), c('level', 'text', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'threads', columns: [user('buyerName', 'buyerId'), c('messages', 'number', 'sm'), c('createdAt', 'datetime', 'md'), c('lastMessageAt', 'datetime')] },
  { key: 'messages', columns: [user('senderName', 'senderId'), c('role', 'text', 'sm'), c('body'), c('createdAt', 'datetime', 'md'), c('readAt', 'datetime', 'lg')] },
  { key: 'reveals', columns: [user('userName', 'userId'), c('revealedAt', 'datetime')] },
  { key: 'applications', columns: [user('applicantName', 'applicantId'), c('status', 'status'), c('message', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'promotions', columns: [c('type'), c('status', 'status'), c('pricePaid', 'money', 'sm'), c('startsAt', 'datetime'), c('endsAt', 'datetime'), c('createdAt', 'datetime', 'lg')] },
  { key: 'activityViewers', columns: [user('userName', 'userId'), c('platform', 'text', 'sm'), c('appVersion', 'text', 'lg'), c('views', 'number'), c('firstViewedAt', 'datetime', 'lg'), c('lastViewedAt', 'datetime')] },
  { key: 'activityFavourites', columns: [user('userName', 'userId'), c('platform', 'text', 'sm'), c('createdAt', 'datetime')] },
  { key: 'activityDaily', columns: [c('day', 'date'), c('event'), c('count', 'number'), c('visitors', 'number', 'sm'), c('mobile', 'number', 'md'), c('desktop', 'number', 'md'), c('search', 'number', 'lg'), c('direct', 'number', 'lg'), c('share', 'number', 'lg'), c('clicks', 'number', 'lg')] },
  { key: 'activityEvents', columns: [c('kind'), user('userName', 'userId'), c('platform', 'text', 'sm'), c('screen', 'text', 'md'), c('occurredAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];
