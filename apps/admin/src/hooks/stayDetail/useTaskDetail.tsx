import { ClipboardList, ListChecks, Wrench } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { TaskRecord } from '@/types/detail/stayDetail';
import { TASK_CONFIG } from './stayConfigs';
import { useStayFormat } from './useStayFormat';

export const useTaskDetail = (id: string) => {
  const view = useRecordDetail<TaskRecord>(TASK_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const checklist = Array.isArray(record?.checklist) ? record.checklist.length : 0;
  const attachments = Array.isArray(record?.attachments) ? record.attachments.length : 0;
  const fields: Field[] = record
    ? [
        { label: t('fields.taskType'), value: view.lookup('codes', record.taskType) },
        { label: t('fields.state'), value: <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} /> },
        { label: t('fields.priority'), value: record.priority ? view.lookup('codes', record.priority) : null },
        { label: t('fields.assignee'), value: record.assigneeName },
        { label: t('fields.property'), value: record.propertyName },
        { label: t('fields.unit'), value: record.unit },
        { label: t('fields.reservation'), value: record.reservationNumber },
        { label: t('fields.reference'), value: record.reference },
        { label: t('fields.checklist'), value: String(checklist) },
        { label: t('fields.attachments'), value: String(attachments) },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.updatedAt'), value: f.when(record.updatedAt) },
        { label: t('fields.completedAt'), value: f.when(record.completedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.checklist'), value: String(checklist), icon: <ListChecks /> },
        { label: t('figures.propertyTasks'), value: String(record.figures.propertyTasks), icon: <ClipboardList /> },
        { label: t('figures.openPropertyTasks'), value: String(record.figures.openPropertyTasks), icon: <Wrench /> },
        { label: t('figures.unitTasks'), value: String(record.figures.unitTasks), icon: <Wrench /> },
      ]
    : [];
  return { view, record, fields, figures };
};
