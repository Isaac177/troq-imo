import { Banknote, ListChecks, Receipt, Wallet } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatIsoDay, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { SettlementRecord } from '@/types/detail/moneyDetail';
import { SETTLEMENT_CONFIG } from './moneyConfigs';

export const useSettlementDetail = (id: string) => {
  const view = useRecordDetail<SettlementRecord>(SETTLEMENT_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const money = (value: number) => formatCdf(value, language, 0);
  const count = (value: number) => formatNumber(value, language, 0);
  const payout = record?.payout ?? null;
  const fields: Field[] = record
    ? [
        { label: t('fields.state'), value: <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} /> },
        { label: t('fields.recordNumber'), value: record.recordNumber },
        { label: t('fields.reference'), value: record.reference },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.period'), value: `${formatIsoDay(record.periodFrom.slice(0, 10))} - ${formatIsoDay(record.periodTo.slice(0, 10))}` },
        { label: t('fields.reservations'), value: count(record.reservationCount) },
        { label: t('fields.commission'), value: money(record.commissionTotal) },
        { label: t('fields.paymentRef'), value: record.paymentRef },
        { label: t('fields.reasonCode'), value: record.reasonCode ? view.lookup('codes', record.reasonCode) : null },
        { label: t('fields.payoutMethod'), value: payout ? view.lookup('codes', payout.method) : t('fields.noPayout') },
        { label: t('fields.payoutName'), value: payout?.accountName ?? null },
        { label: t('fields.payoutProvider'), value: payout?.provider ? view.lookup('codes', payout.provider) : null },
        { label: t('fields.payoutNumber'), value: payout?.maskedNumber ?? null },
        { label: t('fields.createdBy'), value: record.createdByName },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.stateChangedBy'), value: record.stateChangedByName },
        { label: t('fields.updatedAt'), value: f.when(record.updatedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.commission'), value: money(record.commissionTotal), icon: <Banknote /> },
        { label: t('figures.base'), value: money(record.figures.baseTotal), icon: <Wallet /> },
        { label: t('figures.items'), value: count(record.figures.items), icon: <ListChecks /> },
        { label: t('figures.ownerPaid'), value: money(record.figures.ownerPaid), icon: <Receipt /> },
      ]
    : [];
  return { view, record, fields, figures, canManage: record ? record.state !== 'PAID' && record.state !== 'FAILED' : false };
};
