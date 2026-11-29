export type PayoutMethod = 'MOBILE_MONEY' | 'BANK_TRANSFER';

export type PayoutAccount = {
  ownerId: string;
  method: PayoutMethod;
  accountName: string;
  accountNumber: string;
  provider?: string | null;
  branch?: string | null;
  version: number;
  updatedAt: string;
};

export type PayoutAccountInput = {
  method: PayoutMethod;
  accountName: string;
  accountNumber: string;
  provider?: string;
  branch?: string;
  expectedVersion?: number;
};

export type PayoutAccountForm = {
  method: PayoutMethod;
  accountName: string;
  accountNumber: string;
  provider: string;
  branch: string;
};
