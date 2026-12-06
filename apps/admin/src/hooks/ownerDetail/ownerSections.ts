import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'user' } });

export const OWNER_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'people', sections: ['members', 'grants', 'agreements', 'transfers', 'followers', 'statusHistory', 'trustEvents'] },
  { key: 'business', sections: ['applications', 'properties', 'posts', 'reservations', 'reviews', 'cases', 'conversations', 'postReports'] },
  { key: 'money', sections: ['plans', 'planPayments', 'assistantPurchases', 'assistantLedger', 'assistantTasks', 'commissionEntries', 'topups', 'commissionRates', 'settlements', 'payoutAccounts'] },
  { key: 'activity', sections: ['activityPosts', 'activityViewers'] },
  { key: 'audit', sections: ['audit'] },
];

export const OWNER_SECTIONS: SectionDef[] = [
  { key: 'members', columns: [user('name', 'userId'), c('email', 'text', 'md'), c('phone', 'text', 'lg'), c('isPrimary', 'bool', 'sm'), c('status', 'status'), c('lastLoginAt', 'datetime', 'md'), c('createdAt', 'datetime', 'lg')] },
  { key: 'grants', columns: [user('userName', 'userId'), c('permission'), c('scopeType', 'text', 'md'), c('expiresAt', 'datetime', 'md'), c('createdAt', 'datetime')] },
  { key: 'agreements', columns: [c('versionId'), user('userName', 'userId'), c('acceptedAt', 'datetime')] },
  { key: 'transfers', columns: [c('fromName'), c('toName'), c('status', 'status'), c('requestedAt', 'datetime'), c('expiresAt', 'datetime', 'md'), c('resolvedAt', 'datetime', 'md')] },
  { key: 'followers', columns: [user('name', 'userId'), c('createdAt', 'datetime')] },
  { key: 'statusHistory', columns: [c('status', 'status'), c('reasonCode'), user('actorName', 'actorId'), c('createdAt', 'datetime')] },
  { key: 'trustEvents', columns: [c('kind'), c('reasonCode', 'text', 'sm'), c('level', 'text', 'md'), c('note', 'text', 'lg'), c('expiresAt', 'datetime', 'md'), c('revokedAt', 'datetime', 'md'), c('createdAt', 'datetime')] },
  { key: 'applications', columns: [c('recordNumber', 'record'), c('displayName'), c('kind', 'text', 'md'), c('status', 'status'), user('applicantName', 'applicantId'), c('submittedAt', 'datetime', 'md'), c('decidedAt', 'datetime', 'lg')] },
  { key: 'properties', columns: [c('recordNumber', 'record'), c('name'), c('status', 'status'), c('neighborhood', 'text', 'md'), c('propertyType', 'text', 'md'), c('verification', 'status', 'lg'), c('createdAt', 'datetime', 'lg'), c('deletedAt', 'datetime', 'lg')] },
  { key: 'posts', columns: [c('recordNumber', 'record'), c('title'), c('status', 'status'), c('listingType', 'text', 'md'), c('priceCdf', 'money', 'sm'), c('priceUsd', 'usd', 'sm'), c('publishedAt', 'datetime', 'lg'), c('expiresAt', 'datetime', 'lg'), c('createdAt', 'datetime', 'md'), c('deletedAt', 'datetime', 'lg')] },
  { key: 'reservations', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('state', 'status'), user('guestName', 'guestId'), c('totalAmount', 'money', 'sm'), c('commissionAmount', 'money', 'md'), c('createdAt', 'datetime')] },
  { key: 'reviews', columns: [user('guestName', 'guestId'), c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), c('reply', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'cases', columns: [c('recordNumber', 'record'), c('caseType'), c('reason', 'text', 'md'), c('state', 'status'), c('claimAmount', 'money', 'md'), c('createdAt', 'datetime')] },
  { key: 'conversations', columns: [c('recordNumber', 'record'), c('kind'), c('subjectType', 'text', 'md'), c('status', 'status'), c('lastMessageAt', 'datetime', 'md'), c('createdAt', 'datetime', 'lg')] },
  { key: 'postReports', columns: [c('title'), c('reasonCode'), c('status', 'status'), c('createdAt', 'datetime')] },
  { key: 'plans', columns: [c('planName'), c('status', 'status'), c('startedAt', 'datetime'), c('endsAt', 'datetime'), c('paymentId', 'text', 'lg')] },
  { key: 'planPayments', columns: [c('recordNumber', 'record'), c('planId', 'text', 'md'), c('amountCdf', 'money'), c('status', 'status'), c('method', 'text', 'md'), c('paymentRef', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'assistantPurchases', columns: [c('recordNumber', 'record'), c('credits', 'number'), c('amountCdf', 'money'), c('provider', 'text', 'md'), c('status', 'status'), c('paymentRef', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'assistantLedger', columns: [c('recordNumber', 'record'), c('reason'), c('credits', 'number'), c('amountCdf', 'money', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'assistantTasks', columns: [c('kind'), c('status', 'status'), c('credits', 'number', 'sm'), c('costCdf', 'money', 'md'), c('model', 'text', 'lg'), c('steps', 'number', 'lg'), c('createdAt', 'datetime')] },
  { key: 'commissionEntries', columns: [c('recordNumber', 'record'), c('entryType'), c('amount', 'money'), c('balanceAfter', 'money', 'sm'), c('reasonCode', 'text', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'topups', columns: [c('reference'), c('amount', 'money'), c('provider', 'text', 'md'), c('state', 'status'), c('createdAt', 'datetime'), c('settledAt', 'datetime', 'md')] },
  { key: 'commissionRates', columns: [c('rateBps', 'bps'), c('effectiveFrom', 'datetime'), c('reasonCode', 'text', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime', 'lg')] },
  { key: 'settlements', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('periodFrom', 'date', 'sm'), c('periodTo', 'date', 'sm'), c('reservationCount', 'number', 'md'), c('commissionTotal', 'money'), c('state', 'status')] },
  { key: 'payoutAccounts', columns: [c('method'), c('accountName'), c('accountNumber'), c('provider', 'text', 'md'), c('branch', 'text', 'lg'), c('updatedAt', 'datetime')] },
  { key: 'activityPosts', columns: [c('recordNumber', 'record'), c('title'), c('status', 'status', 'sm'), c('views', 'number'), c('visitors', 'number', 'sm'), c('favourites', 'number'), c('threads', 'number', 'md'), c('lastViewedAt', 'datetime', 'md')] },
  { key: 'activityViewers', columns: [user('userName', 'userId'), c('platform', 'text', 'sm'), c('title', 'text', 'md'), c('views', 'number'), c('firstViewedAt', 'datetime', 'lg'), c('lastViewedAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];
