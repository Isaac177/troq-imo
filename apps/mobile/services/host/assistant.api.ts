import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';
import { idempotencyKey } from '@/utils/host/idempotencyKey';
import type { AssistantAnswer, AssistantDetail, AssistantRequest, AssistantResult, AssistantTask, AssistantUsage } from '@/types/host/assistant';

const fail = <T>(error: unknown): AssistantResult<T> => ({ data: null, error: apiErrorCode(error) });

export const getAssistantStatus = async (client: SessionClient): Promise<boolean> => {
  const response = await client.api.GET('/api/owner/agent/status');
  return Boolean(response.data?.data.configured);
};

export const listAssistantTasks = async (client: SessionClient, page: number, pageSize: number): Promise<AssistantResult<{ items: AssistantTask[]; total: number }>> => {
  const response = await client.api.GET('/api/owner/agent/tasks', { params: { query: { page, pageSize } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: { items: response.data.data.items, total: response.data.data.total }, error: null };
};

export const createAssistantTask = async (client: SessionClient, body: AssistantRequest): Promise<AssistantResult<AssistantTask>> => {
  const response = await client.api.POST('/api/owner/agent/tasks', { body: { ...body, idempotencyKey: idempotencyKey() } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<AssistantDetail>> => {
  const response = await client.api.GET('/api/owner/agent/tasks/{taskId}', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const answerAssistantTasks = async (client: SessionClient, taskId: string, answers: AssistantAnswer[]): Promise<AssistantResult<AssistantDetail>> => {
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

export const forgetAssistantTask = async (client: SessionClient, taskId: string): Promise<AssistantResult<{ id: string }>> => {
  const response = await client.api.DELETE('/api/owner/agent/tasks/{taskId}', { params: { path: { taskId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const getAssistantUsage = async (client: SessionClient, ownerId: string): Promise<AssistantResult<AssistantUsage>> => {
  const response = await client.api.GET('/api/owner/agent/usage', { params: { query: { ownerId } } });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};
