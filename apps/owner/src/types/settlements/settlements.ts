import type { StatusTone } from '@mungini/theme/tones';

export type SettlementState = 'PENDING' | 'APPROVED' | 'PAID' | 'FAILED';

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
export type RequestResult<T> = { data: T | null; error: string | null };

export type SettlementItemLine = {
  id: string;
  reference: string;
  referenceMissing: boolean;
  rateText: string;
  baseText: string;
  commissionText: string;
  earnedText: string;
};

export const SETTLEMENT_STATES: SettlementState[] = ['PENDING', 'APPROVED', 'PAID', 'FAILED'];

export const SETTLEMENT_STATE_TONES: Record<string, StatusTone> = {
  PENDING: 'warning',
  APPROVED: 'info',
  PAID: 'success',
  FAILED: 'danger',
};
