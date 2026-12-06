import { Banknote, CalendarClock, CircleCheck, Layers } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatCharge, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { PlanPaymentRecord } from '@/types/detail/moneyDetail';
import { PLAN_PAYMENT_CONFIG } from './moneyConfigs';

export const usePlanPaymentDetail = (id: string) => {
  const view = useRecordDetail<PlanPaymentRecord>(PLAN_PAYMENT_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.recordNumber'), value: record.recordNumber },
        { label: t('fields.plan'), value: record.planName },
        { label: t('fields.period'), value: record.planPeriodDays === null ? t('fields.noPeriod') : t('fields.days', { count: record.planPeriodDays }) },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.charged'), value: formatCharge(record.chargedAmount, record.currency, language) },
        { label: t('fields.listValue'), value: formatCdf(record.amountCdf, language, 0) },
        { label: t('fields.rate'), value: record.cdfPerUnit === null ? null : `${formatNumber(record.cdfPerUnit, language, 2)} CDF` },
        { label: t('fields.method'), value: view.lookup('codes', record.method) },
        { label: t('fields.reference'), value: record.paymentRef },
        { label: t('fields.note'), value: record.note },
        { label: t('fields.reasonCode'), value: record.reasonCode ? view.lookup('codes', record.reasonCode) : null },
        { label: t('fields.requestedBy'), value: record.requestedByName },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.decidedBy'), value: record.decidedByName },
        { label: t('fields.decidedAt'), value: f.when(record.decidedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.charged'), value: formatCharge(record.chargedAmount, record.currency, language), icon: <Banknote /> },
        { label: t('figures.ownerPayments'), value: String(record.figures.ownerPayments), icon: <Layers /> },
        { label: t('figures.ownerApproved'), value: String(record.figures.ownerApproved), icon: <CircleCheck /> },
        { label: t('figures.ownerApprovedCdf'), value: formatCdf(record.figures.ownerApprovedCdf, language, 0), icon: <CalendarClock /> },
      ]
    : [];
  return { view, record, fields, figures, canManage: record?.status === 'PENDING' };
};
