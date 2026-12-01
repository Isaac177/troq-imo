import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { RequestResult } from '../types/request';
import type { AnalyticsData, AnalyticsRange } from '../types/analytics';

type Response = { error?: unknown; data?: { data: AnalyticsData } };

const wrap = (response: Response): RequestResult<AnalyticsData> => {
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error), blockers: [] };
  return { data: response.data.data, error: null, blockers: [] };
};

export const getPropertyAnalytics = async (client: SessionClient, propertyId: string, days: AnalyticsRange, offerId: string): Promise<RequestResult<AnalyticsData>> =>
  wrap(await client.api.GET('/api/owner/properties/{propertyId}/analytics', { params: { path: { propertyId }, query: { days, ...(offerId ? { offerId } : {}) } } }));

export const getOwnerAnalytics = async (client: SessionClient, ownerId: string, days: AnalyticsRange, propertyId: string, offerId: string): Promise<RequestResult<AnalyticsData>> =>
  wrap(await client.api.GET('/api/owner/owners/{ownerId}/analytics', { params: { path: { ownerId }, query: { days, ...(propertyId ? { propertyId } : {}), ...(offerId ? { offerId } : {}) } } }));

export const getOfferAnalytics = async (client: SessionClient, offerId: string, days: AnalyticsRange): Promise<RequestResult<AnalyticsData>> =>
  wrap(await client.api.GET('/api/owner/offers/{offerId}/analytics', { params: { path: { offerId }, query: { days } } }));

export const getPlatformAnalytics = async (client: SessionClient, days: AnalyticsRange, ownerId: string, propertyId: string, offerId: string): Promise<RequestResult<AnalyticsData>> =>
  wrap(await client.api.GET('/api/admin/analytics', { params: { query: { days, ...(ownerId ? { ownerId } : {}), ...(propertyId ? { propertyId } : {}), ...(offerId ? { offerId } : {}) } } }));
