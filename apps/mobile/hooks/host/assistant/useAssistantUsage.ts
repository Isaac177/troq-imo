import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getAssistantUsage } from '@/services/host/assistant.api';
import type { AssistantUsage } from '@/types/host/assistant';
import { useAssistantCopy } from '@/hooks/host/assistant/useAssistantCopy';

export const useAssistantUsage = (ownerId: string) => {
  const { client } = useSession();
  const { copy } = useAssistantCopy();
  const [usage, setUsage] = useState<AssistantUsage | null>(null);

  const reload = useCallback(async () => {
    const result = await getAssistantUsage(client, ownerId);
    if (result.data) setUsage(result.data);
  }, [client, ownerId]);

  useEffect(() => {
    void reload().catch(() => undefined);
  }, [reload]);

  const credits = usage?.credits ?? 0;
  const price = usage?.cdfPerCredit ?? 0;
  const bought = usage && price > 0 ? Math.floor(usage.purchasedCdf / price) : 0;
  const left = bought > 0 ? Math.max(0, Math.min(1, credits / bought)) : 0;

  return {
    ready: usage !== null,
    reload,
    ratio: 1 - left,
    percentLeft: Math.round(left * 100),
    reached: usage !== null && credits <= 0,
    credits: credits.toLocaleString('fr-FR'),
    state: credits <= 0 ? copy('usageEmpty') : left <= 0.2 ? copy('usageLow') : left <= 0.5 ? copy('usageHalf') : copy('usageGood'),
    labels: { title: copy('usageCardTitle'), unit: copy('usageUnit'), left: copy('usageLeft'), reached: copy('usageLimitReached') },
  };
};

export type AssistantUsageView = ReturnType<typeof useAssistantUsage>;
