import type { components } from '@mungini/api';

export type HostQuota = components['schemas']['PlanQuotaView'];

export type HostPlan = components['schemas']['SubscriptionPlanView'];

export type HostPayment = components['schemas']['PlanPaymentView'];

export type HostPlanCard = { id: string; code: string; name: string; price: string; monthly: string; limit: string; period: string; current: boolean };
