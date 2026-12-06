import { ArrowRightLeft, Coins, Layers, Wallet } from 'lucide-react';
import { formatCdf, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { CreditMovementRecord } from '@/types/detail/moneyDetail';
import { CREDIT_MOVEMENT_CONFIG } from './moneyConfigs';

export const useCreditMovementDetail = (id: string) => {
  const view = useRecordDetail<CreditMovementRecord>(CREDIT_MOVEMENT_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const money = (value: number) => formatCdf(value, language, 0);
  const signed = (value: number) => `${value > 0 ? '+' : ''}${formatCdf(value, language, 0)}`;
  const fields: Field[] = record
    ? [
        { label: t('fields.kind'), value: view.lookup('kinds', record.kind) },
        { label: t('fields.recordNumber'), value: record.recordNumber },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.amount'), value: signed(record.amountCdf) },
        { label: t('fields.credits'), value: record.credits === null ? null : formatNumber(record.credits, language, 0) },
        { label: t('fields.balanceBefore'), value: money(record.balanceBefore) },
        { label: t('fields.balanceAfter'), value: money(record.balanceAfter) },
        { label: t('fields.note'), value: record.note },
        { label: t('fields.task'), value: record.taskId },
        { label: t('fields.createdBy'), value: record.createdByName },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.amount'), value: signed(record.amountCdf), icon: <ArrowRightLeft /> },
        { label: t('figures.balanceAfter'), value: money(record.balanceAfter), icon: <Wallet /> },
        { label: t('figures.ownerBalance'), value: money(record.figures.ownerBalance), icon: <Coins /> },
        { label: t('figures.ownerMovements'), value: String(record.figures.ownerMovements), icon: <Layers /> },
      ]
    : [];
  return { view, record, fields, figures };
};
