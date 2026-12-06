import { useMemo, useState } from 'react';
import { useDebouncedValue, type CalendarRange } from '@mungini/ui-web';
import { useCityTimezone } from '@/hooks/assistantCredits/useCityTimezone';
import { useCreditMovements } from '@/hooks/assistantCredits/useCreditMovements';
import { useCreditPurchases } from '@/hooks/assistantCredits/useCreditPurchases';
import { usePaymentsExport } from '@/hooks/assistantCredits/usePaymentsExport';
import { usePaymentsSummary } from '@/hooks/assistantCredits/usePaymentsSummary';
import { useCreditAdjust } from '@/hooks/assistantConsumption/useCreditAdjust';

export const useAssistantPayments = () => {
  const [tab, setTab] = useState('payments');
  const [range, setRange] = useState<CalendarRange>({ start: null, end: null });
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search, 250);
  const [reload, setReload] = useState(0);
  const timezone = useCityTimezone();
  const filters = useMemo(() => ({ from: range.start ?? '', to: range.end ?? range.start ?? '', q }), [range.start, range.end, q]);
  const summary = usePaymentsSummary(filters, reload);
  const purchases = useCreditPurchases(filters, timezone, reload);
  const movements = useCreditMovements(filters, timezone, reload);
  const adjust = useCreditAdjust(() => setReload((value) => value + 1));
  const exporter = usePaymentsExport(tab, filters, purchases.status, movements.kind);
  const t = summary.t;
  return {
    t, tab, setTab, range, setRange, search, setSearch, summary, purchases, movements, adjust, exporter,
    tabs: [{ value: 'payments', label: t('tabPayments') }, { value: 'movements', label: t('tabMovements') }],
    adjustLabel: t('adjust'),
  };
};
