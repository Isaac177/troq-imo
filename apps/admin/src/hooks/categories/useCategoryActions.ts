import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { listAllSiblings, reorderCategories, retireCategory } from '@/services/categories/categories.api';
import { CATEGORY_ERROR_CODES, type AdminCategory } from '@/types/categories/categories';

type Options = { locale: string; onChanged: () => void };

export const useCategoryActions = ({ locale, onChanged }: Options) => {
  const { t } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client } = useSession();
  const [retiring, setRetiring] = useState<AdminCategory | null>(null);
  const [busy, setBusy] = useState(false);

  const message = (code: string | null) => (code && (CATEGORY_ERROR_CODES as readonly string[]).includes(code) ? translate(`errors.${code}`) : translate('errors.generic'));

  const move = async (row: AdminCategory, direction: -1 | 1) => {
    if (busy) return;
    setBusy(true);
    const siblings = await listAllSiblings(client, locale, row.parentId ?? '').catch(() => null);
    const ids = siblings?.data?.filter((item) => item.status !== 'RETIRED').map((item) => item.id) ?? [];
    const index = ids.indexOf(row.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ids.length) {
      setBusy(false);
      if (!siblings?.data) toast({ title: message(siblings?.error ?? null), tone: 'danger' });
      return;
    }
    const moved = ids.splice(index, 1);
    ids.splice(target, 0, ...moved);
    const result = await reorderCategories(client, row.parentId ?? null, ids).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      toast({ title: message(result?.error ?? null), tone: 'danger' });
      return;
    }
    toast({ title: translate('moved'), tone: 'success' });
    onChanged();
  };

  const confirmRetire = async () => {
    if (!retiring) return;
    setBusy(true);
    const result = await retireCategory(client, retiring.id).catch(() => null);
    setBusy(false);
    if (!result?.data) {
      toast({ title: message(result?.error ?? null), tone: 'danger' });
      setRetiring(null);
      return;
    }
    setRetiring(null);
    toast({ title: translate('retired'), tone: 'success' });
    onChanged();
  };

  return {
    busy,
    retiring,
    askRetire: setRetiring,
    cancelRetire: () => setRetiring(null),
    confirmRetire,
    moveUp: (row: AdminCategory) => move(row, -1),
    moveDown: (row: AdminCategory) => move(row, 1),
  };
};
