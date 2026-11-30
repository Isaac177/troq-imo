import { createNumberFormat } from '@mungini/utils';
import { useEffect, useState } from 'react';
import type { StatusTone } from '@mungini/theme/tones';
import { useSession } from '@mungini/session';
import { useAssistantLabels } from '@/hooks/assistant/useAssistantLabels';
import { getAssistantUsage } from '@/services/assistant/assistant.api';
import type { AssistantUsage } from '@/types/assistant/assistant';

export const useAssistantUsage = (ownerId: string, refreshKey: number) => {
  const labels = useAssistantLabels();
  const { client } = useSession();
  const [usage, setUsage] = useState<AssistantUsage | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    let active = true;
    void getAssistantUsage(client, ownerId).then((result) => {
      if (active && result.data) setUsage(result.data);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, ownerId, refreshKey]);

  const locale = labels.language === 'fr' ? 'fr-FR' : 'en-US';
  const number = createNumberFormat(locale);
  const price = usage?.cdfPerCredit ?? 0;
  const bought = usage && price > 0 ? Math.floor(usage.purchasedCdf / price) : 0;
  const credits = usage?.credits ?? 0;
  const remainingPercent = bought > 0 ? Math.max(0, Math.min(100, Math.round((credits / bought) * 100))) : 0;
  const tone: StatusTone = remainingPercent <= 20 ? 'danger' : remainingPercent <= 50 ? 'warning' : 'success';
  const t = labels.translate;
  return {
    ready: usage !== null,
    tone, remainingPercent,
    reached: usage !== null && credits <= 0,
    nearLimit: remainingPercent <= 20,
    remaining: number.format(credits),
    remainingExact: number.format(credits),
    bought: number.format(bought),
    price: number.format(price),
    tokensPerCredit: number.format(usage?.tokensPerCredit ?? 0),
    tokensPerCreditValue: usage?.tokensPerCredit ?? 0,
    balanceExact: number.format(credits),
    state: credits <= 0 ? t('usageEmpty') : remainingPercent <= 20 ? t('usageLow') : remainingPercent <= 50 ? t('usageHalf') : t('usageGood'),
    cardLabels: { title: t('usageCardTitle'), remaining: t('usageRemaining'), bought: t('usageBought'), price: t('usagePrice'), tokens: t('usageTokensPer'), unit: t('usageUnit') },
    labels: { title: t('usageTitle'), unit: t('usageUnit'), reached: t('usageLimitReached'), buy: t('usageBuy') },
  };
};

export type AssistantUsageView = ReturnType<typeof useAssistantUsage>;
