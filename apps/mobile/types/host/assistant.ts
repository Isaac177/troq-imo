import type { components } from '@mungini/api';

export type AssistantTask = components['schemas']['AgentTaskView'];
export type AssistantDetail = components['schemas']['AgentTaskDetailView'];
export type AssistantQuestion = components['schemas']['AgentQuestionView'];
export type AssistantUsage = components['schemas']['AgentUsageView'];
export type AssistantAttachment = components['schemas']['AgentAttachmentInput'];
export type AssistantResult<T> = { data: T | null; error: string | null };
export type AssistantAnswer = { questionId: string; answer: string; values: string[] };
export type AssistantRequest = { ownerId: string; request: string; locale: string; allowSubmit: boolean; attachments: AssistantAttachment[] };
