import type { components } from '@mungini/api';

export type AssistantPurchase = components['schemas']['AgentPurchaseView'];
export type AssistantPack = components['schemas']['AgentAdminPackView'];
export type AssistantPurchaseDecisionBody = components['schemas']['AgentPurchaseDecisionInput'];
export type AssistantCreditsResult<T> = { data: T | null; error: string | null };
