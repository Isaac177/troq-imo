import { Image, MessageSquare, Flag, Users } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { ConversationRecord } from '@/types/detail/chatDetail';
import { CONVERSATION_CONFIG } from '@/hooks/moneyDetail/chatConfigs';

export const useConversationDetail = (id: string) => {
  const view = useRecordDetail<ConversationRecord>(CONVERSATION_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const count = (value: number) => formatNumber(value, view.labels.language, 0);
  const subjectLink = record?.subjectId
    ? record.subjectType === 'RESERVATION' ? `/reservations/${record.subjectId}` : record.subjectType === 'OFFER' ? `/posts/${record.subjectId}` : null
    : null;
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.recordNumber'), value: record.recordNumber },
        { label: t('fields.kind'), value: view.lookup('codes', record.kind) },
        { label: t('fields.subject'), value: record.subjectTitle ? `${view.lookup('codes', record.subjectType ?? '')} ${record.subjectTitle}` : null },
        { label: t('fields.user'), value: record.userName },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.assignedStaff'), value: record.assignedStaffName ?? t('fields.unassigned') },
        { label: t('fields.createdBy'), value: record.createdByName },
        { label: t('fields.blockedSide'), value: record.blockedSide ? view.lookup('codes', record.blockedSide) : t('fields.notBlocked') },
        { label: t('fields.blockedAt'), value: f.when(record.blockedAt) },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.lastMessageAt'), value: f.when(record.lastMessageAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.messages'), value: count(record.figures.messages), icon: <MessageSquare /> },
        { label: t('figures.participants'), value: `${count(record.figures.userMessages)} / ${count(record.figures.ownerMessages)} / ${count(record.figures.staffMessages)}`, icon: <Users /> },
        { label: t('figures.images'), value: count(record.figures.images), icon: <Image /> },
        { label: t('figures.openReports'), value: count(record.figures.openReports), icon: <Flag /> },
      ]
    : [];
  return { view, record, fields, figures, subjectLink };
};
