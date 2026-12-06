import { FileText, MessageSquare, Paperclip, Banknote } from 'lucide-react';
import { useSession } from '@mungini/session';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail, type RecordConfig } from '@/hooks/recordDetail/useRecordDetail';
import type { CaseRecord } from '@/types/detail/stayDetail';
import { useStayFormat } from './useStayFormat';

export const useCaseDetail = (config: RecordConfig, id: string) => {
  const { can } = useSession();
  const view = useRecordDetail<CaseRecord>(config, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const decision = record?.decision ?? null;
  const fields: Field[] = record
    ? [
        { label: t('fields.caseType'), value: view.lookup('codes', record.caseType) },
        { label: t('fields.state'), value: <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} /> },
        { label: t('fields.reason'), value: record.reason },
        { label: t('fields.resolution'), value: record.resolution },
        { label: t('fields.claimAmount'), value: f.money(record.claimAmount) },
        { label: t('fields.deadline'), value: f.when(record.deadlineAt) },
        { label: t('fields.assignedTo'), value: record.assignedToName },
        { label: t('fields.assignedAt'), value: f.when(record.assignedAt) },
        { label: t('fields.escalatedAt'), value: f.when(record.escalatedAt) },
        { label: t('fields.escalationReason'), value: record.escalationReason },
        { label: t('fields.reservation'), value: record.reservationNumber },
        { label: t('fields.reference'), value: record.reference },
        { label: t('fields.guest'), value: record.guestName },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.property'), value: record.propertyName },
        { label: t('fields.decision'), value: decision ? view.labels.status(decision.decision) : null },
        { label: t('fields.approvedAmount'), value: f.money(decision?.approvedAmount ?? null) },
        { label: t('fields.payout'), value: decision?.payoutState ? view.labels.status(decision.payoutState) : null },
        { label: t('fields.decidedAt'), value: f.when(decision?.decidedAt ?? null) },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.closedAt'), value: f.when(record.closedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.claimAmount'), value: f.money(record.claimAmount) ?? '-', icon: <Banknote /> },
        { label: t('figures.evidence'), value: String(record.figures.evidence), icon: <Paperclip /> },
        { label: t('figures.statements'), value: String(record.figures.statements), icon: <FileText /> },
        { label: t('figures.messages'), value: String(record.figures.messages), icon: <MessageSquare /> },
      ]
    : [];
  return { view, record, fields, figures, canManage: can('properties.moderate') && record ? record.state !== 'CLOSED' : false };
};
