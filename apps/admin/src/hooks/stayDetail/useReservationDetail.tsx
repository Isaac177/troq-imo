import { Banknote, FolderOpen, MessageSquare, Percent } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { ReservationRecord } from '@/types/detail/stayDetail';
import { RESERVATION_CONFIG } from './stayConfigs';
import { useStayFormat } from './useStayFormat';

export const useReservationDetail = (id: string) => {
  const view = useRecordDetail<ReservationRecord>(RESERVATION_CONFIG, id);
  const f = useStayFormat(view);
  const record = view.record;
  const t = view.t;
  const fields: Field[] = record
    ? [
        { label: t('fields.state'), value: <StatusDot tone={statusToneFor(record.state)} label={view.labels.status(record.state)} /> },
        { label: t('fields.guest'), value: record.guestName },
        { label: t('fields.email'), value: record.guestEmail },
        { label: t('fields.phone'), value: record.guestPhone },
        { label: t('fields.property'), value: record.propertyName },
        { label: t('fields.owner'), value: record.ownerName },
        { label: t('fields.checkIn'), value: f.day(record.checkIn) },
        { label: t('fields.checkOut'), value: f.day(record.checkOut) },
        { label: t('fields.source'), value: record.source ? view.lookup('codes', record.source) : null },
        { label: t('fields.bookingMode'), value: record.bookingMode ? view.lookup('codes', record.bookingMode) : null },
        { label: t('fields.total'), value: f.money(record.totalAmount) },
        { label: t('fields.commissionRate'), value: record.commissionRateBps === null ? null : `${(record.commissionRateBps / 100).toFixed(2)}%` },
        { label: t('fields.commission'), value: f.money(record.commissionAmount) },
        { label: t('fields.commissionCharged'), value: f.money(record.commissionChargedAmount) },
        { label: t('fields.net'), value: f.money(record.operatorNetAmount) },
        { label: t('fields.paymentRef'), value: record.paymentRef },
        { label: t('fields.approvalDeadline'), value: f.when(record.approvalDeadlineAt) },
        { label: t('fields.specialRequest'), value: record.specialRequest },
        { label: t('fields.cancelledAt'), value: f.when(record.cancelledAt) },
        { label: t('fields.cancellationCharge'), value: f.money(record.cancellationChargeAmount) },
        { label: t('fields.cancellationReason'), value: record.cancellationReason },
        { label: t('fields.createdAt'), value: f.when(record.createdAt) },
        { label: t('fields.updatedAt'), value: f.when(record.updatedAt) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.total'), value: f.money(record.totalAmount) ?? '', icon: <Banknote /> },
        { label: t('figures.commission'), value: f.money(record.commissionAmount) ?? '-', icon: <Percent /> },
        { label: t('figures.messages'), value: String(record.figures.messages), icon: <MessageSquare /> },
        { label: t('figures.cases'), value: String(record.figures.cases), icon: <FolderOpen /> },
      ]
    : [];
  return { view, record, fields, figures };
};
