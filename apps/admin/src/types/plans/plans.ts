import type { components } from '@mungini/api';

export type Plan = components['schemas']['SubscriptionPlanView'];
export type PlanPage = components['schemas']['Envelope_Page_SubscriptionPlanView']['data'];
export type PlanCreateBody = components['schemas']['CreateSubscriptionPlanInput'];
export type PlanUpdateBody = components['schemas']['UpdateSubscriptionPlanInput'];
export type PlanPayment = components['schemas']['PlanPaymentView'] & { ownerLogoUrl?: string | null };
export type PlanPaymentPage = components['schemas']['Envelope_Page_PlanPaymentView']['data'];
export type PlanPaymentDecisionBody = components['schemas']['DecidePlanPaymentInput'];
export type PlanPaymentDecisionResult = components['schemas']['PlanPaymentDecisionView'];
export type RequestResult<T> = { data: T | null; error: string | null };
