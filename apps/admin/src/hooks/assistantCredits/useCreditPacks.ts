import { createNumberFormat } from '@mungini/utils';
import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { useAssistantCreditLabels } from '@/hooks/assistantCredits/useAssistantCreditLabels';
import { listAssistantPacks, setAssistantPack } from '@/services/assistantCredits/assistantCredits.api';
import type { AssistantPack } from '@/types/assistantCredits/assistantCredits';

export const useCreditPacks = () => {
  const labels = useAssistantCreditLabels();
  const { client, can } = useSession();
  const [packs, setPacks] = useState<AssistantPack[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(0);
  const allowed = can('plans.manage');

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    void listAssistantPacks(client).then((result) => {
      if (!active) return;
      if (result.data) setPacks(result.data);
      else setError(labels.error(result.error));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, allowed]);

  const toggle = async (credits: number, active: boolean) => {
    setBusy(credits);
    setError(null);
    try {
      const result = await setAssistantPack(client, credits, active);
      if (result.data) setPacks((current) => current.map((pack) => (pack.credits === credits ? result.data ?? pack : pack)));
      else setError(labels.error(result.error));
    } catch {
      setError(labels.error(null));
    } finally {
      setBusy(0);
    }
  };

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  return {
    labels, visible: allowed && packs.length > 0, error, busy, toggle,
    items: packs.map((pack) => ({ credits: pack.credits, text: number.format(pack.credits), active: pack.active })),
  };
};

export type CreditPacksView = ReturnType<typeof useCreditPacks>;
