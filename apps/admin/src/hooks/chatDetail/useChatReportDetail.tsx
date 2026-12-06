import { Flag, MessageSquare, UserX, Users } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatNumber } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import { useStayFormat } from '@/hooks/stayDetail/useStayFormat';
import type { ChatReportRecord } from '@/types/detail/chatDetail';
import { CHAT_REPORT_CONFIG } from '@/hooks/moneyDetail/chatConfigs';

export const useChatReportDetail = (id: string) => {
  const view = useRecordDetail<ChatReportRecord>(CHAT_REPORT_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const count = (value: number) => formatNumber(value, view.labels.language, 0);
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.reason'), value: view.lookup('codes', record.reasonCode) },
        { label: t('fields.reporter'), value: record.reporterName },
        { label: t('fields.reported'), value: record.reportedName },
        { label: t('fields.conversation'), value: record.conversationNumber },
        { label: t('fields.message'), value: record.messageBody ?? (record.messageHasImage ? t('fields.imageOnly') : t('fields.wholeConversation')) },
        { label: t('fields.messageAt'), value: f.when(record.messageAt) },
        { label: t('fields.note'), value: record.note },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.resolvedBy'), value: record.resolvedByName },
        { label: t('fields.resolvedAt'), value: f.when(record.resolvedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.reporterReports'), value: count(record.figures.reporterReports), icon: <Flag /> },
        { label: t('figures.reportedReports'), value: count(record.figures.reportedReports), icon: <UserX /> },
        { label: t('figures.reportedMessages'), value: count(record.figures.reportedMessages), icon: <Users /> },
        { label: t('figures.conversationMessages'), value: count(record.figures.conversationMessages), icon: <MessageSquare /> },
      ]
    : [];
  return { view, record, fields, figures, canResolve: record?.status === 'OPEN' };
};
