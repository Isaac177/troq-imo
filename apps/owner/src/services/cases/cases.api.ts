import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type {
  AddEvidencePayload,
  CaseEvidence,
  CaseEvidenceContent,
  CaseOption,
  OwnerCase,
  OwnerCasePage,
  OpenCasePayload,
  RequestResult,
} from '@/types/cases/cases';

export type CaseQuery = {
  ownerId: string;
  state: string;
  page: number;
  pageSize: number;
};

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

export const listCases = async (client: SessionClient, query: CaseQuery): Promise<RequestResult<OwnerCasePage>> => {
  const response = await client.api.GET('/api/owner/cases', {
    params: {
      query: {
        ownerId: query.ownerId,
        page: query.page,
        pageSize: query.pageSize,
        ...(query.state ? { state: query.state } : {}),
      },
    },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getCase = async (client: SessionClient, caseId: string): Promise<RequestResult<OwnerCase>> => {
  const response = await client.api.GET('/api/owner/cases/{caseId}', { params: { path: { caseId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const openCase = async (client: SessionClient, input: OpenCasePayload): Promise<RequestResult<OwnerCase>> => {
  const response = await client.api.POST('/api/owner/cases', { body: input });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const closeCase = async (client: SessionClient, caseId: string, expectedVersion: number, resolution: string): Promise<RequestResult<OwnerCase>> => {
  const response = await client.api.POST('/api/owner/cases/{caseId}/close', {
    params: { path: { caseId } },
    body: { expectedVersion, resolution },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listEvidence = async (client: SessionClient, caseId: string): Promise<RequestResult<CaseEvidence[]>> => {
  const response = await client.api.GET('/api/owner/cases/{caseId}/evidence', { params: { path: { caseId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const addEvidence = async (client: SessionClient, caseId: string, input: AddEvidencePayload): Promise<RequestResult<CaseEvidence>> => {
  const response = await client.api.POST('/api/owner/cases/{caseId}/evidence', {
    params: { path: { caseId } },
    body: input,
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getEvidence = async (client: SessionClient, evidenceId: string): Promise<RequestResult<CaseEvidenceContent>> => {
  const response = await client.api.GET('/api/owner/cases/evidence/{evidenceId}', { params: { path: { evidenceId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listReservationChoices = async (client: SessionClient, ownerId: string, locale: string): Promise<RequestResult<CaseOption[]>> => {
  const response = await client.api.GET('/api/owner/reservations', {
    params: { query: { ownerId, page: 1, pageSize: 100, locale } },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data.items.map((item) => ({ value: item.id, label: item.recordNumber })), error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');
