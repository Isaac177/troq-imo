import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  PostActionResult, PostBulkBody, PostBulkResult, PostDecisionBody, PostDetail, PostPage, PostSummary, ReportDecisionBody, ReportDecisionResult, ReportPage, RequestResult,
  Revision, RevisionDecisionBody,
} from '@/types/posts/posts';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export type PostFilters = { status: string; offerKind: string; q: string; page: number; pageSize: number; propertyId?: string };

export const listPosts = async (client: SessionClient, filters: PostFilters): Promise<RequestResult<PostPage>> => {
  const query = {
    page: filters.page,
    pageSize: filters.pageSize,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.offerKind ? { offerKind: filters.offerKind } : {}),
    ...(filters.q ? { q: filters.q } : {}),
    ...(filters.propertyId ? { propertyId: filters.propertyId } : {}),
  };
  const response = await client.api.GET('/api/admin/offers', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPostsSummary = async (client: SessionClient): Promise<RequestResult<PostSummary>> => {
  const response = await client.api.GET('/api/admin/offers/summary');
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getPost = async (client: SessionClient, offerId: string): Promise<RequestResult<PostDetail>> => {
  const response = await client.api.GET('/api/admin/offers/{offerId}', { params: { path: { offerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const decidePost = async (client: SessionClient, offerId: string, body: PostDecisionBody): Promise<RequestResult<PostActionResult>> => {
  const response = await client.api.POST('/api/admin/offers/{offerId}/decide', { params: { path: { offerId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const bulkDecidePosts = async (client: SessionClient, body: PostBulkBody): Promise<RequestResult<PostBulkResult>> => {
  const response = await client.api.POST('/api/admin/offers/bulk-decision', { body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getRevision = async (client: SessionClient, offerId: string, revisionId: string): Promise<RequestResult<Revision>> => {
  const response = await client.api.GET('/api/admin/offers/{offerId}/revisions/{revisionId}', { params: { path: { offerId, revisionId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const decideRevision = async (client: SessionClient, offerId: string, revisionId: string, body: RevisionDecisionBody): Promise<RequestResult<Revision>> => {
  const response = await client.api.POST('/api/admin/offers/{offerId}/revisions/{revisionId}/decide', { params: { path: { offerId, revisionId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listReports = async (client: SessionClient, status: string, reasonCode: string, page: number, pageSize: number): Promise<RequestResult<ReportPage>> => {
  const query = { page, pageSize, ...(status ? { status } : {}), ...(reasonCode ? { reasonCode } : {}) };
  const response = await client.api.GET('/api/admin/offer-reports', { params: { query } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const decideReport = async (client: SessionClient, reportId: string, body: ReportDecisionBody): Promise<RequestResult<ReportDecisionResult>> => {
  const response = await client.api.POST('/api/admin/offer-reports/{reportId}/decide', { params: { path: { reportId } }, body });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');
