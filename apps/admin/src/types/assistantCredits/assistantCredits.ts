import type { components } from '@mungini/api';

export type AssistantPurchase = components['schemas']['AgentPurchaseView'];
export type AssistantPack = components['schemas']['AgentAdminPackView'];
export type AssistantPurchaseDecisionBody = components['schemas']['AgentPurchaseDecisionInput'];
export type AssistantCreditsResult<T> = { data: T | null; error: string | null };
export type AssistantPricing = components['schemas']['AgentPricingView'];
export type AssistantPricingBody = components['schemas']['AgentPricingInput'];
export type AssistantOwnerTerms = components['schemas']['AgentOwnerTermsView'];
export type AssistantOwnerTermsBody = components['schemas']['AgentOwnerTermsInput'];
export type AssistantOwnerTermsResult = components['schemas']['AgentOwnerTermsResult'];
export type AssistantAdjustmentBody = components['schemas']['AgentAdjustmentInput'];
export type AssistantAdjustment = components['schemas']['AgentAdjustmentView'];
export type AssistantConsumptionSummary = components['schemas']['AgentConsumptionSummaryView'];
export type AssistantConsumptionDay = components['schemas']['AgentConsumptionDayView'];
export type AssistantConsumptionOwner = components['schemas']['AgentConsumptionOwnerView'];
export type AssistantLedgerRow = components['schemas']['AgentLedgerRowView'];
export type AssistantConsumptionTask = components['schemas']['AgentConsumptionTaskView'];
export type AssistantPage<T> = { items: T[]; total: number };
