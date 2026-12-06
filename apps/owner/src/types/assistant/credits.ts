import type { components } from '@mungini/api';

export type CreditPack = components['schemas']['AgentCreditPackView'];
export type CreditPurchase = components['schemas']['AgentPurchaseView'];
export type CreditPurchaseInput = { ownerId: string; credits: number; provider: string; phone: string; currency?: string };
export type CreditOffers = components['schemas']['AgentCreditOffersView'];
export type CreditLedgerRow = components['schemas']['AgentLedgerRowView'];
