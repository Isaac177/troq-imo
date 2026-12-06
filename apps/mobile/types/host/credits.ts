import type { components } from '@mungini/api';

export type CreditOffers = components['schemas']['AgentCreditOffersView'];
export type CreditPurchase = components['schemas']['AgentPurchaseView'];
export type CreditPurchaseInput = { ownerId: string; credits: number; provider: string; phone: string; currency?: string };
