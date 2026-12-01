import type { components } from '@mungini/api';
import type { StatusTone } from '@mungini/theme/tones';

export type AdminOwner = components['schemas']['AdminOwnerView'];

export const SETTLEMENT_STATES = ['PENDING', 'APPROVED', 'PAID', 'FAILED'] as const;

export type SettlementState = (typeof SETTLEMENT_STATES)[number];

export const SETTLEMENT_STATE_TONES: Record<SettlementState, StatusTone> = {
  PENDING: 'warning',
  APPROVED: 'info',
  PAID: 'success',
  FAILED: 'danger',
};

export const SETTLEMENT_ACTIONS = ['approve', 'pay', 'fail'] as const;

export type SettlementAction = (typeof SETTLEMENT_ACTIONS)[number];

export const FAIL_REASON_CODES = ['PAYMENT_REJECTED', 'PAYOUT_ACCOUNT_MISSING', 'DETAILS_MISMATCH', 'OWNER_REQUESTED', 'FRAUD_SUSPECTED'] as const;

export type FailReasonCode = (typeof FAIL_REASON_CODES)[number];

export type Settlement = {
  id: string;
  recordNumber: string;
  periodFrom: string;
  periodTo: string;
  reservationCount: number;
  commissionTotal: string;
  state: string;
  paymentRef?: string | null;
  reasonCode?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
};

export type SettlementItem = {
  id: string;
  reservationId: string;
  reservationReference?: string | null;
  rateBps: number;
  baseAmount: string;
  commissionAmount: string;
  earnedAt: string;
};

export type SettlementDetail = Settlement & { items: SettlementItem[] };

export type SettlementPage = { items: Settlement[]; total: number; page: number; pageSize: number };

export type PayoutAccount = {
  method: string;
  accountName: string;
  accountNumber: string;
  provider?: string | null;
  branch?: string | null;
  version: number;
  updatedAt: string;
};

export type SettlementFact = { key: string; label: string; value: string };

export type SettlementItemLine = {
  id: string;
  reference: string;
  referenceMissing: boolean;
  rateText: string;
  baseText: string;
  commissionText: string;
  earnedText: string;
};

export type PayoutAccountLine = { key: string; label: string; value: string };

export type RequestResult<T> = { data: T | null; error: string | null };
