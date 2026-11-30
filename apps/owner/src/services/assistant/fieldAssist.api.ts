import type { SessionClient } from '@mungini/session';
import { apiErrorCode } from '@mungini/session';

export type FieldAssistMode = 'translate' | 'prefill' | 'refine';
export type FieldAssistValue = { field: string; value: string };
export type FieldAssistRequest = {
  ownerId: string;
  mode: FieldAssistMode;
  fields: string[];
  sourceText?: string;
  known: FieldAssistValue[];
  current?: FieldAssistValue[];
  history?: string[];
  draftId?: string | null;
  propertyId?: string | null;
  offerId?: string | null;
};
export type FieldAssistResult = { values: FieldAssistValue[]; error: string | null };

export const requestFieldAssist = async (client: SessionClient, request: FieldAssistRequest): Promise<FieldAssistResult> => {
  const response = await client.api.POST('/api/owner/agent/field-assist', {
    body: {
      ownerId: request.ownerId,
      mode: request.mode,
      fields: request.fields,
      sourceText: request.sourceText ?? null,
      known: request.known,
      current: request.current ?? [],
      history: request.history ?? [],
      draftId: request.draftId ?? null,
      propertyId: request.propertyId ?? null,
      offerId: request.offerId ?? null,
    },
  });
  if (response.error || !response.data) return { values: [], error: apiErrorCode(response.error) };
  return { values: response.data.data.values, error: null };
};
