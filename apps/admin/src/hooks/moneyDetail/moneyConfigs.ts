import type { ColumnDef, ColumnKind, SectionDef, TabGroup } from '@/types/detail/detail';
import type { RecordConfig } from '@/hooks/recordDetail/useRecordDetail';

const c = (key: string, kind: ColumnKind = 'text', hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind, hideBelow });
const user = (key: string, id: string, hideBelow?: ColumnDef['hideBelow']): ColumnDef => ({ key, kind: 'person', hideBelow, person: { name: key, id, type: 'user' } });

export const PLAN_PAYMENT_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'effect', sections: ['subscriptions', 'ownerPayments'] },
  { key: 'audit', sections: ['audit'] },
];

export const PLAN_PAYMENT_SECTIONS: SectionDef[] = [
  { key: 'subscriptions', columns: [c('plan'), c('status', 'status'), c('startedAt', 'datetime'), c('endsAt', 'datetime', 'sm')] },
  { key: 'ownerPayments', columns: [c('recordNumber', 'record'), c('plan', 'text', 'sm'), c('status', 'status'), c('chargedAmount', 'charge'), c('createdAt', 'datetime', 'md')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const PLAN_PAYMENT_CONFIG: RecordConfig = {
  namespace: 'adminPlanPaymentDetail',
  basePath: (id) => `/api/admin/plan-payments/${id}`,
  groups: PLAN_PAYMENT_GROUPS,
  sections: PLAN_PAYMENT_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CREDIT_PURCHASE_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'effect', sections: ['ledger', 'ownerPurchases'] },
  { key: 'audit', sections: ['audit'] },
];

export const CREDIT_PURCHASE_SECTIONS: SectionDef[] = [
  { key: 'ledger', columns: [c('recordNumber', 'record'), c('reason', 'code'), c('credits', 'number'), c('amountCdf', 'money', 'sm'), c('note', 'text', 'md'), c('createdAt', 'datetime')] },
  { key: 'ownerPurchases', columns: [c('recordNumber', 'record'), c('credits', 'number'), c('status', 'status'), c('chargedAmount', 'charge'), c('provider', 'code', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const CREDIT_PURCHASE_CONFIG: RecordConfig = {
  namespace: 'adminCreditPurchaseDetail',
  basePath: (id) => `/api/admin/agent-credit-purchases/${id}`,
  groups: CREDIT_PURCHASE_GROUPS,
  sections: CREDIT_PURCHASE_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CREDIT_MOVEMENT_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'effect', sections: ['source', 'ownerMovements'] },
  { key: 'audit', sections: ['audit'] },
];

export const CREDIT_MOVEMENT_SECTIONS: SectionDef[] = [
  { key: 'source', columns: [c('recordNumber', 'record'), c('credits', 'number'), c('status', 'status'), c('chargedAmount', 'charge'), c('provider', 'code', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'ownerMovements', columns: [c('recordNumber', 'record'), c('reason', 'code'), c('credits', 'number', 'sm'), c('amountCdf', 'money'), c('note', 'text', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const CREDIT_MOVEMENT_CONFIG: RecordConfig = {
  namespace: 'adminCreditMovementDetail',
  basePath: (id) => `/api/admin/agent-credit-movements/${id}`,
  groups: CREDIT_MOVEMENT_GROUPS,
  sections: CREDIT_MOVEMENT_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CONSUMPTION_OWNER_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'ledger', sections: ['ledger', 'adjustments', 'purchases'] },
  { key: 'tasks', sections: ['tasks'] },
  { key: 'audit', sections: ['audit'] },
];

export const CONSUMPTION_OWNER_SECTIONS: SectionDef[] = [
  { key: 'ledger', columns: [c('recordNumber', 'record'), c('reason', 'code'), c('credits', 'number', 'sm'), c('amountCdf', 'money'), c('balanceAfter', 'money', 'md'), c('note', 'text', 'lg'), c('createdAt', 'datetime', 'sm')] },
  { key: 'adjustments', columns: [c('recordNumber', 'record'), c('credits', 'number', 'sm'), c('amountCdf', 'money'), c('note', 'text', 'md'), user('byName', 'byId', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'purchases', columns: [c('recordNumber', 'record'), c('credits', 'number'), c('status', 'status'), c('chargedAmount', 'charge'), c('provider', 'code', 'md'), c('createdAt', 'datetime', 'sm')] },
  { key: 'tasks', columns: [c('status', 'status'), c('kind', 'code', 'sm'), c('model', 'text', 'lg'), c('inputTokens', 'number', 'md'), c('outputTokens', 'number', 'md'), c('credits', 'number', 'sm'), c('costCdf', 'money'), c('stepCount', 'number', 'lg'), c('errorCode', 'code', 'lg'), c('createdAt', 'datetime', 'sm')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const CONSUMPTION_OWNER_CONFIG: RecordConfig = {
  namespace: 'adminConsumptionOwnerDetail',
  basePath: (id) => `/api/admin/agent-consumption/owners/${id}`,
  groups: CONSUMPTION_OWNER_GROUPS,
  sections: CONSUMPTION_OWNER_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const PLAN_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'people', sections: ['subscribers', 'payments'] },
  { key: 'revenue', sections: ['revenue'] },
  { key: 'rules', sections: ['categoryLimits'] },
  { key: 'audit', sections: ['audit'] },
];

export const PLAN_SECTIONS: SectionDef[] = [
  { key: 'subscribers', columns: [{ key: 'ownerName', kind: 'person', person: { name: 'ownerName', id: 'ownerId', type: 'owner' } }, c('status', 'status'), c('startedAt', 'datetime', 'sm'), c('endsAt', 'datetime', 'md')] },
  { key: 'payments', columns: [c('recordNumber', 'record'), { key: 'ownerName', kind: 'person', hideBelow: 'sm', person: { name: 'ownerName', id: 'ownerId', type: 'owner' } }, c('status', 'status'), c('chargedAmount', 'charge'), c('createdAt', 'datetime', 'md')] },
  { key: 'revenue', columns: [c('month', 'date'), c('payments', 'number'), c('amountCdf', 'money')] },
  { key: 'categoryLimits', columns: [c('path', 'text', 'md'), c('nameEn'), c('nameFr', 'text', 'sm'), c('activeLimit', 'number'), c('weight', 'number', 'md')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const PLAN_CONFIG: RecordConfig = {
  namespace: 'adminPlanDetail',
  basePath: (id) => `/api/admin/plans/${id}`,
  groups: PLAN_GROUPS,
  sections: PLAN_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const SETTLEMENT_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'lines', sections: ['items'] },
  { key: 'related', sections: ['ownerSettlements'] },
  { key: 'audit', sections: ['audit'] },
];

export const SETTLEMENT_SECTIONS: SectionDef[] = [
  { key: 'items', columns: [c('reservationNumber', 'record'), c('reference', 'text', 'md'), c('rateBps', 'bps', 'sm'), c('baseAmount', 'money', 'sm'), c('commissionAmount', 'money'), c('earnedAt', 'datetime', 'md')] },
  { key: 'ownerSettlements', columns: [c('recordNumber', 'record'), c('periodFrom', 'date', 'sm'), c('periodTo', 'date', 'sm'), c('reservationCount', 'number', 'md'), c('commissionTotal', 'money'), c('state', 'status'), c('createdAt', 'datetime', 'lg')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const SETTLEMENT_CONFIG: RecordConfig = {
  namespace: 'adminSettlementDetail',
  basePath: (id) => `/api/admin/commission-settlements/${id}`,
  groups: SETTLEMENT_GROUPS,
  sections: SETTLEMENT_SECTIONS,
  gates: { audit: 'audit.read' },
};

export const CREDIT_ACCOUNT_GROUPS: TabGroup[] = [
  { key: 'overview', sections: [] },
  { key: 'ledger', sections: ['entries', 'topups'] },
  { key: 'commission', sections: ['rates', 'settlements'] },
  { key: 'audit', sections: ['audit'] },
];

export const CREDIT_ACCOUNT_SECTIONS: SectionDef[] = [
  { key: 'entries', columns: [c('recordNumber', 'record'), c('entryType', 'code'), c('amount', 'money'), c('balanceAfter', 'money', 'sm'), c('reservationNumber', 'record', 'md'), c('reasonCode', 'code', 'lg'), c('paymentRef', 'text', 'lg'), c('createdAt', 'datetime', 'sm')] },
  { key: 'topups', columns: [c('reference', 'text', 'md'), c('chargedAmount', 'charge'), c('provider', 'code', 'md'), c('phone', 'text', 'lg'), c('state', 'status'), c('reason', 'text', 'lg'), c('createdAt', 'datetime', 'sm'), c('settledAt', 'datetime', 'lg')] },
  { key: 'rates', columns: [c('rateBps', 'bps'), c('effectiveFrom', 'datetime'), c('reasonCode', 'code', 'sm'), user('changedByName', 'changedById', 'md'), c('note', 'text', 'lg')] },
  { key: 'settlements', columns: [c('recordNumber', 'record'), c('periodFrom', 'date', 'sm'), c('periodTo', 'date', 'sm'), c('reservationCount', 'number', 'md'), c('commissionTotal', 'money'), c('state', 'status'), c('createdAt', 'datetime', 'lg')] },
  { key: 'audit', columns: [c('action'), user('actorName', 'actorId'), c('reason', 'text', 'md'), c('change', 'json', 'lg'), c('createdAt', 'datetime')] },
];

export const CREDIT_ACCOUNT_CONFIG: RecordConfig = {
  namespace: 'adminCreditAccountDetail',
  basePath: (id) => `/api/admin/credits/owners/${id}`,
  groups: CREDIT_ACCOUNT_GROUPS,
  sections: CREDIT_ACCOUNT_SECTIONS,
  gates: { audit: 'audit.read' },
};
