import { MessageSquare, Star, ThumbsUp, User } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { ReviewRecord } from '@/types/detail/stayDetail';
import { REVIEW_CONFIG } from './stayConfigs';
import { useStayFormat } from './useStayFormat';

export const useReviewDetail = (id: string) => {
  const view = useRecordDetail<ReviewRecord>(REVIEW_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.rating'), value: `${record.rating} / 5` },
        { label: t('fields.comment'), value: record.comment },
        { label: t('fields.reply'), value: record.operatorReply },
        { label: t('fields.repliedAt'), value: f.when(record.operatorRepliedAt) },
        { label: t('fields.moderatedBy'), value: record.moderatedByName },
        { label: t('fields.moderatedAt'), value: f.when(record.moderatedAt) },
        { label: t('fields.guest'), value: record.guestName },
        { label: t('fields.property'), value: record.propertyName },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.reservation'), value: record.reservationNumber },
        { label: t('fields.reference'), value: record.reference },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.rating'), value: `${record.rating} / 5`, icon: <Star /> },
        { label: t('figures.propertyAverage'), value: record.figures.propertyAverage === null ? '-' : String(record.figures.propertyAverage), icon: <ThumbsUp /> },
        { label: t('figures.propertyReviews'), value: String(record.figures.propertyReviews), icon: <MessageSquare /> },
        { label: t('figures.guestReviews'), value: String(record.figures.guestReviews), icon: <User /> },
      ]
    : [];
  return { view, record, fields, figures };
};
