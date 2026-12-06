import { CheckCircle2, Clock, FileText, History } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatDateTime } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { ApplicationRecord } from '@/types/detail/applicationDetail';
import { APPLICATION_CONFIG } from './applicationConfig';

export const useApplicationDetail = (id: string) => {
  const view = useRecordDetail<ApplicationRecord>(APPLICATION_CONFIG, id);
  const record = view.record;
  const t = view.t;
  const when = (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null);
  const fields: Field[] = record
    ? [
        { label: t('fields.kind'), value: view.lookup('kinds', record.kind) },
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.applicant'), value: record.applicantName },
        { label: t('fields.email'), value: record.applicantEmail },
        { label: t('fields.phone'), value: record.applicantPhone },
        { label: t('fields.city'), value: record.cityId },
        { label: t('fields.createdAt'), value: when(record.createdAt) },
        { label: t('fields.submittedAt'), value: when(record.submittedAt) },
        { label: t('fields.decidedAt'), value: when(record.decidedAt) },
        { label: t('fields.decidedBy'), value: record.decidedByName },
        { label: t('fields.reason'), value: record.reasonCode ? view.lookup('reasons', record.reasonCode) : null },
        { label: t('fields.owner'), value: record.ownerRecordNumber },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.documents'), value: String(record.figures.documents), icon: <FileText /> },
        { label: t('figures.approved'), value: String(record.figures.approvedDocuments), icon: <CheckCircle2 /> },
        { label: t('figures.pending'), value: String(record.figures.pendingDocuments), icon: <Clock /> },
        { label: t('figures.previous'), value: String(record.figures.previousApplications), icon: <History /> },
      ]
    : [];
  return { view, record, fields, figures, canReview: record?.status === 'PENDING_REVIEW' };
};
