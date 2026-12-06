import { useCallback, useState } from 'react';
import { useCreditTopups } from '@/hooks/credits/useCreditTopups';
import { useTopupForm } from '@/hooks/credits/useTopupForm';

export const useTopupPanel = (ownerId: string, timezone: string, refreshBalance: () => void) => {
  const [open, setOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const form = useTopupForm(ownerId, () => setReloadKey((value) => value + 1));
  const history = useCreditTopups(ownerId, timezone, reloadKey, refreshBalance);

  const changeOpen = useCallback(
    (next: boolean) => {
      if (next) form.reset();
      setOpen(next);
    },
    [form],
  );

  return { open, changeOpen, form, history };
};

export type TopupPanelView = ReturnType<typeof useTopupPanel>;
