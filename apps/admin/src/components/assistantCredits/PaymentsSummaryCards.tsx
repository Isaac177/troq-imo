import { Banknote, Clock, Coins, Gift, TriangleAlert, Undo2 } from 'lucide-react';
import { Select, StatCard } from '@mungini/ui-web';
import type { PaymentsSummaryView } from '@/hooks/assistantCredits/usePaymentsSummary';

type Props = { view: PaymentsSummaryView };

export default function PaymentsSummaryCards({ view }: Props) {
  const t = view.t;
  const summary = view.summary;
  if (!summary) return null;
  const lost = summary.failed.count + summary.cancelled.count;
  return (
    <div className="flex flex-col gap-2">
      {view.currencyOptions.length > 1 ? (
        <div className="w-[120px]"><Select options={view.currencyOptions} value={view.currency} onValueChange={view.setCurrency} ariaLabel={t('currency')} /></div>
      ) : null}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label={t('collected')} value={view.money(summary.completed.amount)} icon={<Banknote />} tone="positive" />
        <StatCard label={t('creditsSold')} value={view.number.format(summary.completed.credits)} icon={<Coins />} tone="positive" />
        <StatCard label={t('pendingPayments')} value={`${view.number.format(summary.pending.count)} · ${view.money(summary.pending.amount)}`} icon={<Clock />} tone="attention" />
        <StatCard label={t('lostPayments')} value={view.number.format(lost)} icon={<TriangleAlert />} tone="problem" />
        <StatCard label={t('creditsGranted')} value={view.number.format(summary.granted.credits)} icon={<Gift />} tone="people" />
        <StatCard label={t('creditsRemoved')} value={view.number.format(summary.removed.credits)} icon={<Undo2 />} tone="problem" />
      </div>
      {view.providers.length > 0 ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-label text-muted-foreground">
          {view.providers.map((item) => (
            <li key={item.code}><span className="font-medium text-foreground">{item.label}</span> {item.count} · {item.amount}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
