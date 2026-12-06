import type { AssistantConsumptionOwner } from '@/types/assistantCredits/assistantCredits';

export type PlanPaymentRecord = {
  id: string;
  recordNumber: string;
  status: string;
  method: string;
  paymentRef: string | null;
  note: string | null;
  reasonCode: string | null;
  amountCdf: number;
  currency: string;
  chargedAmount: number;
  cdfPerUnit: number | null;
  planId: string;
  planName: string;
  planPeriodDays: number | null;
  ownerId: string;
  ownerName: string | null;
  requestedById: string;
  requestedByName: string | null;
  decidedById: string | null;
  decidedByName: string | null;
  decidedAt: string | null;
  createdAt: string;
  figures: { ownerPayments: number; ownerApproved: number; ownerApprovedCdf: number; subscriptions: number };
};

export type CreditPurchaseRecord = {
  id: string;
  recordNumber: string;
  status: string;
  credits: number;
  cdfPerCredit: number;
  amountCdf: number;
  currency: string;
  chargedAmount: number;
  cdfPerUnit: number | null;
  provider: string;
  phone: string;
  paymentRef: string | null;
  reason: string | null;
  ledgerId: string | null;
  ownerId: string;
  ownerName: string | null;
  requestedById: string;
  requestedByName: string | null;
  decidedAt: string | null;
  createdAt: string;
  figures: { ownerPurchases: number; ownerCompleted: number; ownerCredits: number };
};

export type CreditMovementRecord = {
  id: string;
  recordNumber: string;
  reason: string;
  kind: string;
  amountCdf: number;
  credits: number | null;
  note: string | null;
  taskId: string | null;
  ownerId: string;
  ownerName: string | null;
  createdById: string | null;
  createdByName: string | null;
  createdAt: string;
  balanceBefore: number;
  balanceAfter: number;
  figures: { ownerMovements: number; ownerBalance: number };
};

export type ConsumptionOwnerRecord = AssistantConsumptionOwner & {
  customPrice: boolean;
  creditsGranted: number;
  creditsRemoved: number;
  tasksTotal: number;
  tasksFailed: number;
  termsUpdatedAt: string | null;
  termsUpdatedById: string | null;
  termsUpdatedByName: string | null;
};

export type PlanRecord = {
  id: string;
  code: string;
  nameEn: string;
  nameFr: string;
  activeOfferLimit: number;
  priceCdf: number;
  periodDays: number | null;
  isFree: boolean;
  status: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  figures: { activeSubscribers: number; totalSubscribers: number; pendingPayments: number; revenueCdf: number };
};

export type SettlementRecord = {
  id: string;
  recordNumber: string;
  reference: string;
  state: string;
  periodFrom: string;
  periodTo: string;
  reservationCount: number;
  commissionTotal: number;
  paymentRef: string | null;
  reasonCode: string | null;
  ownerId: string;
  ownerName: string | null;
  createdById: string;
  createdByName: string | null;
  stateChangedById: string | null;
  stateChangedByName: string | null;
  createdAt: string;
  updatedAt: string;
  payout: { method: string; accountName: string; provider: string | null; maskedNumber: string } | null;
  figures: { items: number; baseTotal: number; ownerSettlements: number; ownerPaid: number };
};

export type CreditAccountRecord = {
  ownerId: string;
  ownerName: string | null;
  balance: number;
  accountUpdatedAt: string | null;
  rateBps: number | null;
  lastEntryAt: string | null;
  figures: { entries: number; toppedUp: number; commission: number; pendingTopups: number; settlements: number };
};
