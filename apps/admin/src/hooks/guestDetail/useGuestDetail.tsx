import { Banknote, CalendarDays, Heart, Star } from 'lucide-react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatDateTime } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { Figure } from '@/components/recordDetail/RecordDetailLayout';
import { useRecordDetail } from '@/hooks/recordDetail/useRecordDetail';
import type { GuestRecord } from '@/types/detail/guestDetail';
import { GUEST_CONFIG } from './guestConfig';

export const useGuestDetail = (id: string) => {
  const view = useRecordDetail<GuestRecord>(GUEST_CONFIG, id);
  const record = view.record;
  const t = view.t;
  const when = (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null);
  const name = record ? [record.firstName, record.lastName].filter(Boolean).join(' ') || record.email || record.id : '';
  const fields: Field[] = record
    ? [
        { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
        { label: t('fields.email'), value: record.email },
        { label: t('fields.phone'), value: record.phone },
        { label: t('fields.language'), value: record.language },
        { label: t('fields.createdAt'), value: when(record.createdAt) },
        { label: t('fields.lastLoginAt'), value: when(record.lastLoginAt) },
        { label: t('fields.lastSeenAt'), value: when(record.lastSeenAt) },
        { label: t('fields.emailVerifiedAt'), value: when(record.emailVerifiedAt) },
        { label: t('fields.phoneVerifiedAt'), value: when(record.phoneVerifiedAt) },
        { label: t('fields.firstBookingAt'), value: when(record.firstBookingAt) },
        { label: t('fields.lastBookingAt'), value: when(record.lastBookingAt) },
        { label: t('fields.devices'), value: String(record.figures.devices) },
      ]
    : [];
  const figures: Figure[] = record
    ? [
        { label: t('figures.reservations'), value: `${record.figures.activeReservations} / ${record.figures.reservations}`, icon: <CalendarDays /> },
        { label: t('figures.lifetimeSpend'), value: formatCdf(record.figures.lifetimeSpend, view.labels.language, 0), icon: <Banknote /> },
        { label: t('figures.reviews'), value: String(record.figures.reviews), icon: <Star /> },
        { label: t('figures.favourites'), value: String(record.figures.favourites), icon: <Heart /> },
      ]
    : [];
  return { view, record, name, fields, figures };
};
