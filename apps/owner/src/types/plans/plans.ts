import type { components } from '@mungini/api';

export type PlanSummary = components['schemas']['SubscriptionPlanView'];
export type QuotaSummary = components['schemas']['PlanQuotaView'];
export type PlanPayment = components['schemas']['PlanPaymentView'];
export type PlanPage = components['schemas']['Envelope_Page_SubscriptionPlanView']['data'];
export type PaymentPage = components['schemas']['Envelope_Page_PlanPaymentView']['data'];
export type PaymentRequestBody = components['schemas']['PlanPaymentRequestInput'];
export type RequestResult<T> = { data: T | null; error: string | null };
