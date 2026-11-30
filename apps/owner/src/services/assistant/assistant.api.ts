import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import type { AssistantBatch, AssistantDetail, AssistantEvidence, AssistantRequest, AssistantResult, AssistantTask, AssistantUsage } from '@/types/assistant/assistant';

const fail = <T>(error: unknown): AssistantResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getAssistantStatus = async (client: SessionClient): Promise<boolean> => {
  const response = await client.api.GET('/api/owner/agent/status');
  return Boolean(response.data?.data.configured);
};

export const listAssistantTasks = async (client: SessionClient, status: string, page: number, pageSize: number): Promise<AssistantResult<{ items: AssistantTask[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/agent/tasks', { params: { query: { page, pageSize, ...(status ? { status } : {}) } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const createAssistantTask = async (client: SessionClient, body: AssistantRequest): Promise<AssistantResult<AssistantTask>> => {
  const response = await client.api.POST('/api/owner/agent/tasks', { body: { ...body, idempotencyKey: crypto.randomUUID() } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.GET('/api/owner/agent/tasks/{taskId}', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const answerAssistantTask = async (client: SessionClient, taskId: string, questionId: string, answer: string): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.POST('/api/owner/agent/tasks/{taskId}/answers', { params: { path: { taskId } }, body: { questionId, answer } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const answerAssistantTasks = async (client: SessionClient, taskId: string, answers: { questionId: string; answer: string; values: string[] }[]): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.POST('/api/owner/agent/tasks/{taskId}/answers', { params: { path: { taskId } }, body: { questionId: '', answer: '', answers } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const cancelAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.POST('/api/owner/agent/tasks/{taskId}/cancel', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const retryAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.POST('/api/owner/agent/tasks/{taskId}/retry', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listRecordEvidence = async (client: SessionClient, recordType: 'property' | 'offer', recordId: string): Promise<AssistantResult<AssistantEvidence[]>> => {
  const response = await client.api.GET('/api/owner/agent/evidence', { params: { query: { recordType, recordId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const confirmEvidence = async (client: SessionClient, evidenceId: string): Promise<AssistantResult<{ id: string; status: string }>> => {
  const response = await client.api.POST('/api/owner/agent/evidence/{evidenceId}/confirm', { params: { path: { evidenceId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const rejectEvidence = async (client: SessionClient, evidenceId: string, replacement: string, clear = false): Promise<AssistantResult<{ id: string; status: string }>> => {
  const response = await client.api.POST('/api/owner/agent/evidence/{evidenceId}/reject', {
    params: { path: { evidenceId } },
    body: { replacement: replacement.trim() || null, clear },
  });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAssistantUsage = async (client: SessionClient, ownerId: string): Promise<AssistantResult<AssistantUsage>> => {
  const response = await client.api.GET('/api/owner/agent/usage', { params: { query: { ownerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const forgetAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<{ id: string }>> => {
  const response = await client.api.DELETE('/api/owner/agent/tasks/{taskId}', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const createAssistantBatch = async (client: SessionClient, body: AssistantBatch): Promise<AssistantResult<AssistantTask[]>> => {
  const response = await client.api.POST('/api/owner/agent/tasks/batch', { body: { ...body, idempotencyKey: crypto.randomUUID() } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
