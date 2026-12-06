export type TopupState = 'PENDING' | 'COMPLETED' | 'FAILED';

export type CreditTopup = {
  id: string;
  amount: number;
  currency: string;
  chargedAmount: number;
  provider: string;
  phoneMasked: string;
  state: TopupState;
  reason: string | null;
  createdAt: string;
  settledAt: string | null;
};

export type CreditTopupPage = { items: CreditTopup[]; total: number; page: number; pageSize: number };

export type TopupInput = { ownerId: string; amount: number; provider: string; phone: string; currency?: string };

export type TopupResult<T> = { data: T | null; error: string | null };
