import type { components } from '@mungini/api';

export type AssistantTask = components['schemas']['AgentTaskView'];
export type AssistantDetail = components['schemas']['AgentTaskDetailView'];
export type AssistantStep = components['schemas']['AgentStepView'];
export type AssistantQuestion = components['schemas']['AgentQuestionView'];
export type AssistantAttachment = components['schemas']['AttachmentView'];
export type AssistantEvidence = components['schemas']['AgentEvidenceView'];
export type AssistantLink = components['schemas']['AgentLinkView'];
export type AssistantRequest = { ownerId: string; request: string; propertyId?: string; offerId?: string; locale: string; allowSubmit: boolean; attachments: components['schemas']['AgentAttachmentInput'][] };
export type AssistantResult<T> = { data: T | null; error: string | null };
export type AssistantUsage = components['schemas']['AgentUsageView'];
export type AssistantBatch = { ownerId: string; request: string; propertyIds: string[]; locale: string; allowSubmit: boolean };
