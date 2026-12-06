import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { FigureDef } from './useEntityTabs';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string): ColumnDef => ({ key, kind: 'person', person: { name: key, id, type: 'user' } });

export const PROPERTY_GROUPS: TabGroup[] = [
  { key: 'inventory', sections: ['photos', 'unitTypes', 'units', 'pools', 'ratePlans', 'restrictions', 'blocks'] },
  { key: 'business', sections: ['posts', 'reservations', 'reviews', 'cases', 'wishlists'] },
  { key: 'moderation', sections: ['revisions', 'trustEvents'] },
  { key: 'activity', sections: ['activityPosts', 'activityViewers', 'activityFavourites'] },
  { key: 'audit', sections: ['audit'] },
];

export const PROPERTY_GATES: Record<string, string> = { activity: 'analytics.read', audit: 'audit.read' };

export const PROPERTY_FIGURES: FigureDef[] = [
  { key: 'photos', kind: 'number' }, { key: 'unitTypes', kind: 'number' }, { key: 'units', kind: 'number' }, { key: 'posts', kind: 'number' },
  { key: 'reservations', kind: 'number' }, { key: 'revenue', kind: 'money' }, { key: 'rating', kind: 'decimal' }, { key: 'reviews', kind: 'number' },
  { key: 'views', kind: 'number' }, { key: 'favourites', kind: 'number' }, { key: 'pendingRevisions', kind: 'number' },
];

export const PROPERTY_SECTIONS: SectionDef[] = [
  { key: 'photos', columns: [c('fileName'), c('status', 'status'), c('isCover', 'bool', 'sm'), c('position', 'number', 'md'), c('sizeBytes', 'number', 'lg'), user('addedByName', 'addedById'), c('createdAt', 'datetime', 'md')] },
  { key: 'unitTypes', columns: [c('name'), c('model', 'text', 'md'), c('category', 'text', 'lg'), c('adults', 'number', 'sm'), c('children', 'number', 'lg'), c('bedrooms', 'number', 'md'), c('beds', 'number', 'lg'), c('bathrooms', 'number', 'lg'), c('status', 'status')] },
  { key: 'units', columns: [c('code'), c('unitType'), c('status', 'status'), c('createdAt', 'datetime', 'md'), c('retiredAt', 'datetime', 'lg')] },
  { key: 'pools', columns: [c('unitType'), c('quantity', 'number'), c('capacity', 'number', 'sm'), c('createdAt', 'datetime', 'md')] },
  { key: 'ratePlans', columns: [c('unitType'), c('basis', 'text', 'sm'), c('meals', 'text', 'md'), c('bookingMode', 'text', 'md'), c('childAmount', 'money', 'lg'), c('status', 'status'), c('createdAt', 'datetime', 'lg')] },
  { key: 'restrictions', columns: [c('kind'), c('basis', 'text', 'md'), c('startDate', 'date'), c('endDate', 'date'), c('value', 'text', 'sm'), c('removedAt', 'datetime', 'lg')] },
  { key: 'blocks', columns: [c('startDate', 'date'), c('endDate', 'date'), c('reason', 'text', 'md'), c('origin', 'text', 'sm'), c('disposition', 'text', 'lg'), user('actorName', 'actorId'), c('removedAt', 'datetime', 'lg')] },
  { key: 'posts', columns: [c('recordNumber', 'record'), c('title'), c('status', 'status'), c('listingType', 'text', 'md'), c('priceCdf', 'money', 'sm'), c('priceUsd', 'usd', 'sm'), c('publishedAt', 'datetime', 'lg'), c('expiresAt', 'datetime', 'lg')] },
  { key: 'reservations', columns: [c('recordNumber', 'record'), c('reference', 'text', 'md'), c('state', 'status'), user('guestName', 'guestId'), c('totalAmount', 'money', 'sm'), c('commissionAmount', 'money', 'lg'), c('createdAt', 'datetime', 'md')] },
  { key: 'reviews', columns: [user('guestName', 'guestId'), c('rating', 'number'), c('comment', 'text', 'sm'), c('status', 'status'), c('reply', 'text', 'lg'), c('createdAt', 'datetime', 'md')] },
  { key: 'cases', columns: [c('recordNumber', 'record'), c('caseType'), c('reason', 'text', 'md'), c('state', 'status'), c('claimAmount', 'money', 'md'), c('createdAt', 'datetime')] },
  { key: 'wishlists', columns: [c('wishlist'), c('addedAt', 'datetime')] },
  { key: 'revisions', columns: [c('number', 'number'), c('reviewStatus', 'status'), c('reasons', 'json', 'lg'), user('submittedByName', 'submittedById'), c('submittedAt', 'datetime', 'md'), user('reviewedByName', 'reviewedById'), c('reviewedAt', 'datetime', 'md')] },
  { key: 'trustEvents', columns: [c('kind'), c('reasonCode', 'text', 'sm'), c('level', 'text', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime')] },
  { key: 'activityPosts', columns: [c('recordNumber', 'record'), c('title'), c('status', 'status', 'sm'), c('views', 'number'), c('visitors', 'number', 'sm'), c('favourites', 'number'), c('threads', 'number', 'md'), c('lastViewedAt', 'datetime', 'md')] },
  { key: 'activityViewers', columns: [user('userName', 'userId'), c('platform', 'text', 'sm'), c('title', 'text', 'md'), c('views', 'number'), c('firstViewedAt', 'datetime', 'lg'), c('lastViewedAt', 'datetime')] },
  { key: 'activityFavourites', columns: [user('userName', 'userId'), c('platform', 'text', 'sm'), c('title', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];
