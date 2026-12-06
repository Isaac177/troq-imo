export type PaymentBucket = { count: number; amount: number; credits: number };
export type ProviderTotal = { provider: string; count: number; amount: number };
export type AdjustmentBucket = { count: number; credits: number; amountCdf: number };

export type PaymentsSummary = {
  currency: string;
  currencies: string[];
  pending: PaymentBucket;
  completed: PaymentBucket;
  failed: PaymentBucket;
  cancelled: PaymentBucket;
  providers: ProviderTotal[];
  granted: AdjustmentBucket;
  removed: AdjustmentBucket;
};

export type CreditMovement = {
  id: string;
  recordNumber: string;
  ownerId: string;
  ownerName: string;
  kind: 'TOPUP' | 'GRANT' | 'REMOVE';
  amountCdf: number;
  credits: number | null;
  note: string | null;
  createdAt: string;
};

export type PaymentFilters = { from: string; to: string; q: string };
