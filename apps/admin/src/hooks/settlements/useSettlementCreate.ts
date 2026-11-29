import { useState } from 'react';
import { useSession } from '@mungini/session';
import type { CalendarRange } from '@mungini/ui-web';
import { settlementMessage } from '@/hooks/settlements/settlementMessages';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { createSettlement } from '@/services/settlements/settlements.api';

type OwnerOption = { value: string; label: string };

type Args = { ownerOptions: OwnerOption[]; currentOwnerId: string; translate: SettlementTranslate; onCreated: (batchId: string, ownerId: string) => void; onDone: () => void };

export const useSettlementCreate = ({ ownerOptions, currentOwnerId, translate, onCreated, onDone }: Args) => {
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [ownerId, setOwnerId] = useState('');
  const [range, setRange] = useState<CalendarRange>({ start: null, end: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openDialog = () => {
    setOwnerId(ownerOptions.some((option) => option.value === currentOwnerId) ? currentOwnerId : ownerOptions[0]?.value ?? '');
    setRange({ start: null, end: null });
    setError(null);
    setOpen(true);
  };

  const closeDialog = () => {
    if (!busy) setOpen(false);
  };

  const onOpenChange = (next: boolean) => {
    if (!next) closeDialog();
  };

  const submit = async () => {
    if (!ownerId || !range.start || !range.end) return;
    setBusy(true);
    setError(null);
    const result = await createSettlement(client, { ownerId, periodFrom: range.start, periodTo: range.end });
    setBusy(false);
    if (result.error || !result.data) {
      setError(settlementMessage(translate, result.error));
      return;
    }
    setOpen(false);
    onDone();
    onCreated(result.data.id, ownerId);
  };

  return {
    open,
    openDialog,
    closeDialog,
    onOpenChange,
    ownerId,
    setOwnerId,
    ownerOptions,
    range,
    setRange,
    busy,
    error,
    canSubmit: Boolean(ownerId && range.start && range.end),
    submit,
    labels: {
      title: translate('createTitle'),
      description: translate('createBody'),
      owner: translate('owner'),
      period: translate('createPeriod'),
      periodPlaceholder: translate('createPeriodPlaceholder'),
      submit: translate('createSubmit'),
      cancel: translate('actions.cancel'),
    },
  };
};

export type SettlementCreate = ReturnType<typeof useSettlementCreate>;
