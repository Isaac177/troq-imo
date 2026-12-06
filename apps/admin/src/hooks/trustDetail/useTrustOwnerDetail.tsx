import { AlertTriangle, Flag, Megaphone, ShieldCheck } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatDateTime } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { TrustRecord } from '@/types/detail/trustDetail';
import { TRUST_CONFIG } from './trustConfig';

export const useTrustOwnerDetail = (id: string) => {
  const view = useRecordDetail<TrustRecord>(TRUST_CONFIG, id);
  const record = view.record;
  const t = view.t;
  const when = (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null);
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.verification'), value: view.lookup('levels', record.verificationLevel) },
        { label: t('fields.strikes'), value: String(record.strikes) },
        { label: t('fields.limitedUntil'), value: when(record.limitedUntil) },
        { label: t('fields.responseRate'), value: record.responseRate === null ? null : `${Math.round(record.responseRate * 100)}% (${record.responseSample})` },
        { label: t('fields.recalculatedAt'), value: when(record.recalculatedAt) },
        { label: t('fields.updatedBy'), value: record.updatedByName },
        { label: t('fields.events'), value: String(record.figures.events) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.activeStrikes'), value: `${record.figures.activeStrikes} / ${record.figures.strikes}`, icon: <AlertTriangle /> },
        { label: t('figures.verifications'), value: String(record.figures.verifications), icon: <ShieldCheck /> },
        { label: t('figures.posts'), value: `${record.figures.livePosts} / ${record.figures.posts}`, icon: <Megaphone /> },
        { label: t('figures.openReports'), value: `${record.figures.openReports} / ${record.figures.reportsAgainst}`, icon: <Flag /> },
      ]
    : [];
  return { view, record, fields, figures };
};
