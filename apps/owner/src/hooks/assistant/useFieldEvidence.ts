import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { listRecordEvidence } from '@/services/assistant/assistant.api';
import type { AssistantEvidence } from '@/types/assistant/assistant';
import { pickBadge, type FieldBadge } from '@/utils/assistant/fieldEvidence';

export const useFieldEvidence = (recordType: 'property' | 'offer', recordId: string | null) => {
  const labels = useAssistantLabels();
  const { client } = useSession();
  const [items, setItems] = useState<AssistantEvidence[]>([]);

  useEffect(() => {
    if (!recordId) {
      setItems([]);
      return;
    }
    let active = true;
    void listRecordEvidence(client, recordType, recordId).then((result) => {
      if (active) setItems(result.data ?? []);
    }).catch(() => {
      if (active) setItems([]);
    });
    return () => {
      active = false;
    };
  }, [client, recordType, recordId]);

  return (formKey: string, current: string): FieldBadge | null => pickBadge(items, formKey, current, labels.translate);
};

export type FieldBadgeFor = ReturnType<typeof useFieldEvidence>;
