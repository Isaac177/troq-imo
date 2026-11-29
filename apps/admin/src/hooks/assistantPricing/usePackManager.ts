import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { createNumberFormat, formatCdf } from '@mungini/utils';
import { useAssistantPricingLabels } from '@/hooks/assistantPricing/useAssistantPricingLabels';
import { createAssistantPack, orderAssistantPacks, updateAssistantPack } from '@/services/assistantCredits/pricing.api';
import { listAssistantPacks } from '@/services/assistantCredits/assistantCredits.api';
import type { AssistantPack } from '@/types/assistantCredits/assistantCredits';

export const usePackManager = (platformPrice: number | null) => {
  const labels = useAssistantPricingLabels();
  const t = labels.t;
  const { client, can } = useSession();
  const allowed = can('plans.manage');
  const [packs, setPacks] = useState<AssistantPack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AssistantPack | null>(null);
  const [creditsText, setCreditsText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    setLoading(true);
    void listAssistantPacks(client).then((result) => {
      if (!active) return;
      if (result.data) setPacks(result.data);
      else setError(labels.error(result.error));
    }).catch(() => undefined).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [client, allowed]);

  const run = async (action: () => Promise<{ error: string | null }>, done: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await action();
      if (result.error) {
        setError(labels.error(result.error));
        return false;
      }
      setNotice(t(done));
      return true;
    } catch {
      setError(labels.error(null));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggle = (pack: AssistantPack, active: boolean) => run(async () => {
    const result = await updateAssistantPack(client, pack.credits, { active });
    const updated = result.data;
    if (updated) setPacks((current) => current.map((item) => (item.credits === pack.credits ? updated : item)));
    return result;
  }, 'packSaved');

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= packs.length) return Promise.resolve(false);
    const next = [...packs];
    const [moved] = next.splice(index, 1);
    if (!moved) return Promise.resolve(false);
    next.splice(target, 0, moved);
    return run(async () => {
      const result = await orderAssistantPacks(client, next.map((pack) => pack.credits));
      if (result.data) setPacks(result.data);
      return result;
    }, 'packOrdered');
  };

  const openCreate = () => {
    setEditing(null);
    setCreditsText('');
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (pack: AssistantPack) => {
    setEditing(pack);
    setCreditsText(String(pack.credits));
    setFormError(null);
    setDialogOpen(true);
  };

  const submit = async () => {
    const credits = Number(creditsText || 0);
    setBusy(true);
    setFormError(null);
    try {
      const result = editing ? await updateAssistantPack(client, editing.credits, { credits }) : await createAssistantPack(client, credits);
      if (!result.data) {
        setFormError(labels.error(result.error));
        return;
      }
      const saved = result.data;
      const replaced = editing?.credits;
      setPacks((current) => (replaced === undefined ? [...current, saved] : current.map((pack) => (pack.credits === replaced ? saved : pack))));
      setDialogOpen(false);
      setNotice(t(editing ? 'packSaved' : 'packCreated'));
    } catch {
      setFormError(labels.error(null));
    } finally {
      setBusy(false);
    }
  };

  const number = createNumberFormat(labels.language === 'fr' ? 'fr-FR' : 'en-US');
  return {
    labels, t, visible: allowed, loading, error, notice, busy, toggle, move, openCreate, openEdit, submit, dialogOpen, setDialogOpen, editing, creditsText, setCreditsText, formError,
    canSubmit: Number(creditsText || 0) > 0,
    items: packs.map((pack, index) => ({
      pack, index, text: number.format(pack.credits), first: index === 0, last: index === packs.length - 1,
      price: platformPrice ? formatCdf(pack.credits * platformPrice, labels.language, 0) : '',
    })),
  };
};

export type PackManagerView = ReturnType<typeof usePackManager>;
