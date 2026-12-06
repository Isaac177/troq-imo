import { Banknote, Clock, Percent, Wallet } from 'lucide-react';
import { formatCdf, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { CreditAccountRecord } from '@/types/detail/moneyDetail';
import { CREDIT_ACCOUNT_CONFIG } from './moneyConfigs';

export const useCreditAccountDetail = (id: string) => {
  const view = useRecordDetail<CreditAccountRecord>(CREDIT_ACCOUNT_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const money = (value: number) => formatCdf(value, language, 0);
  const count = (value: number) => formatNumber(value, language, 0);
  const rate = (value: number | null) => (value === null ? null : `${formatNumber(value / 100, language, 2)}%`);
  const fields: Field[] = record
    ? [
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.balance'), value: money(record.balance) },
        { label: t('fields.rate'), value: rate(record.rateBps) },
        { label: t('fields.toppedUp'), value: money(record.figures.toppedUp) },
        { label: t('fields.commission'), value: money(record.figures.commission) },
        { label: t('fields.entries'), value: count(record.figures.entries) },
        { label: t('fields.pendingTopups'), value: count(record.figures.pendingTopups) },
        { label: t('fields.settlements'), value: count(record.figures.settlements) },
        { label: t('fields.lastEntryAt'), value: f.when(record.lastEntryAt) },
        { label: t('fields.accountUpdatedAt'), value: f.when(record.accountUpdatedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.balance'), value: money(record.balance), icon: <Wallet /> },
        { label: t('figures.rate'), value: rate(record.rateBps) ?? '-', icon: <Percent /> },
        { label: t('figures.toppedUp'), value: money(record.figures.toppedUp), icon: <Banknote /> },
        { label: t('figures.pendingTopups'), value: count(record.figures.pendingTopups), icon: <Clock /> },
      ]
    : [];
  return { view, record, fields, figures };
};
