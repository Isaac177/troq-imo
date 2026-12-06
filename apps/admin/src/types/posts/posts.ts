import type { components } from '@mungini/api';

export type PostItem = components['schemas']['AdminOfferItem'] & { ownerLogoUrl?: string | null };
export type PostPage = components['schemas']['Envelope_Page_AdminOfferItem']['data'];
export type PostDetail = components['schemas']['Envelope_AdminOfferDetail']['data'];
export type PostSummary = components['schemas']['AdminOffersSummary'];
export type PostDecisionBody = components['schemas']['OfferDecisionInput'];
export type PostActionResult = components['schemas']['OfferActionView'];
export type ReportItem = components['schemas']['AdminReportItem'];
export type ReportPage = components['schemas']['Envelope_Page_AdminReportItem']['data'];
export type ReportDecisionBody = components['schemas']['DecideReportInput'];
export type ReportDecisionResult = components['schemas']['OfferReportDecision'];
export type RequestResult<T> = { data: T | null; error: string | null };

export type Revision = components['schemas']['OfferRevisionView'];
export type RevisionDecisionBody = components['schemas']['OfferRevisionDecisionInput'];
export type PostBulkBody = components['schemas']['BulkDecisionInput'];
export type PostBulkResult = components['schemas']['BulkDecisionResult'];
