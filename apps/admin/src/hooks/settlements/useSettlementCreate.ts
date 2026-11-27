import { useState } from 'react';
import { useSession } from '@mungini/session';
import type { CalendarRange } from '@mungini/ui-web';
import { settlementMessage } from '@/hooks/settlements/settlementMessages';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { createSettlement } from '@/services/settlements/settlements.api';

type HostOption = { value: string; label: string };

type Args = { hostOptions: HostOption[]; currentHostId: string; translate: SettlementTranslate; onCreated: (batchId: string, hostId: string) => void; onDone: () => void };

export const useSettlementCreate = ({ hostOptions, currentHostId, translate, onCreated, onDone }: Args) => {
  const { client } = useSession();
  const [open, setOpen] = useState(false);
  const [hostId, setHostId] = useState('');
  const [range, setRange] = useState<CalendarRange>({ start: null, end: null });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openDialog = () => {
    setHostId(hostOptions.some((option) => option.value === currentHostId) ? currentHostId : hostOptions[0]?.value ?? '');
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
    if (!hostId || !range.start || !range.end) return;
    setBusy(true);
    setError(null);
    const result = await createSettlement(client, { hostId, periodFrom: range.start, periodTo: range.end });
    setBusy(false);
    if (result.error || !result.data) {
      setError(settlementMessage(translate, result.error));
      return;
    }
    setOpen(false);
    onDone();
    onCreated(result.data.id, hostId);
  };

  return {
    open,
    openDialog,
    closeDialog,
    onOpenChange,
    hostId,
    setHostId,
    hostOptions,
    range,
    setRange,
    busy,
    error,
    canSubmit: Boolean(hostId && range.start && range.end),
    submit,
    labels: {
      title: translate('createTitle'),
      description: translate('createBody'),
      host: translate('host'),
      period: translate('createPeriod'),
      periodPlaceholder: translate('createPeriodPlaceholder'),
      submit: translate('createSubmit'),
      cancel: translate('actions.cancel'),
    },
  };
};

export type SettlementCreate = ReturnType<typeof useSettlementCreate>;
