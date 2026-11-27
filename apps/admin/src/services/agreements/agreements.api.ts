import { apiErrorCode, extendedApi, type SessionClient } from '@mungini/session';
import type {
  AgreementAction,
  AgreementDraftInput,
  AgreementPage,
  AgreementView,
  RequestResult,
} from '@/types/agreements/agreements';

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export type AgreementQuery = { status?: string; page: number; pageSize: number };

export const listAgreements = async (client: SessionClient, query: AgreementQuery): Promise<RequestResult<AgreementPage>> => {
  const response = await extendedApi(client).GET<AgreementPage>('/api/admin/agreements', {
    params: { query: { page: query.page, pageSize: query.pageSize, ...(query.status && query.status !== 'all' ? { status: query.status } : {}) } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAgreement = async (client: SessionClient, input: AgreementDraftInput): Promise<RequestResult<AgreementView>> => {
  const response = await extendedApi(client).POST<AgreementView>('/api/admin/agreements', { body: input });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const changeAgreementStatus = async (client: SessionClient, agreementId: string, action: AgreementAction): Promise<RequestResult<AgreementView>> => {
  const response = await extendedApi(client).POST<AgreementView>(`/api/admin/agreements/${agreementId}/${action}`);
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');
