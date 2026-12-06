import { Banknote, CircleCheck, Coins, Layers } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatCharge, formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { CreditPurchaseRecord } from '@/types/detail/moneyDetail';
import { CREDIT_PURCHASE_CONFIG } from './moneyConfigs';

export const useCreditPurchaseDetail = (id: string) => {
  const view = useRecordDetail<CreditPurchaseRecord>(CREDIT_PURCHASE_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const language = view.labels.language;
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.recordNumber'), value: record.recordNumber },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.credits'), value: formatNumber(record.credits, language, 0) },
        { label: t('fields.pricePerCredit'), value: formatCdf(record.cdfPerCredit, language, 0) },
        { label: t('fields.charged'), value: formatCharge(record.chargedAmount, record.currency, language) },
        { label: t('fields.listValue'), value: formatCdf(record.amountCdf, language, 0) },
        { label: t('fields.rate'), value: record.cdfPerUnit === null ? null : `${formatNumber(record.cdfPerUnit, language, 2)} CDF` },
        { label: t('fields.provider'), value: view.lookup('codes', record.provider) },
        { label: t('fields.phone'), value: record.phone },
        { label: t('fields.reference'), value: record.paymentRef },
        { label: t('fields.reason'), value: record.reason ? view.lookup('codes', record.reason) : null },
        { label: t('fields.requestedBy'), value: record.requestedByName },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.decidedAt'), value: f.when(record.decidedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.charged'), value: formatCharge(record.chargedAmount, record.currency, language), icon: <Banknote /> },
        { label: t('figures.credits'), value: formatNumber(record.credits, language, 0), icon: <Coins /> },
        { label: t('figures.ownerPurchases'), value: String(record.figures.ownerPurchases), icon: <Layers /> },
        { label: t('figures.ownerCompleted'), value: String(record.figures.ownerCompleted), icon: <CircleCheck /> },
      ]
    : [];
  return { view, record, fields, figures };
};
