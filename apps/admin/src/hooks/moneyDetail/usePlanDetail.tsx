import { Banknote, Clock, UserCheck, Users } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { PlanRecord } from '@/types/detail/moneyDetail';
import { PLAN_CONFIG } from './moneyConfigs';

export const usePlanDetail = (id: string) => {
  const view = useRecordDetail<PlanRecord>(PLAN_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const count = (value: number) => formatNumber(value, language, 0);
  const name = record ? (language === 'fr' ? record.nameFr || record.nameEn : record.nameEn || record.nameFr) : '';
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.code'), value: record.code },
        { label: t('fields.nameEn'), value: record.nameEn },
        { label: t('fields.nameFr'), value: record.nameFr },
        { label: t('fields.price'), value: record.isFree ? t('fields.free') : formatCdf(record.priceCdf, language, 0) },
        { label: t('fields.period'), value: record.periodDays === null ? t('fields.noPeriod') : t('fields.days', { count: record.periodDays }) },
        { label: t('fields.offerLimit'), value: count(record.activeOfferLimit) },
        { label: t('fields.position'), value: count(record.position) },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.updatedAt'), value: f.when(record.updatedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.activeSubscribers'), value: count(record.figures.activeSubscribers), icon: <UserCheck /> },
        { label: t('figures.totalSubscribers'), value: count(record.figures.totalSubscribers), icon: <Users /> },
        { label: t('figures.pendingPayments'), value: count(record.figures.pendingPayments), icon: <Clock /> },
        { label: t('figures.revenue'), value: formatCdf(record.figures.revenueCdf, language, 0), icon: <Banknote /> },
      ]
    : [];
  return { view, record, name, fields, figures };
};
