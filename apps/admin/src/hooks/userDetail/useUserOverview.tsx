import { Bell, Eye, Heart, Laptop, LogIn, MessageSquare, Phone, UserPlus } from 'lucide-react';
import type { ReactNode } from 'react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatDateTime } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { UserDetailView } from './useUserDetail';

export type Figure = { label: string; value: string; icon: ReactNode };

export const useUserOverview = (view: UserDetailView): { fields: Field[]; figures: Figure[]; name: string } => {
  const record = view.record;
  if (!record) return { fields: [], figures: [], name: '' };
  const t = view.t;
  const when = (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null);
  const number = new Intl.NumberFormat(view.labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const figures = record.figures;
  const verified = (value: string | null) => (value ? `${t('verified')} ${when(value)}` : t('notVerified'));
  return {
    name: [record.firstName, record.lastName].filter(Boolean).join(' ') || record.email || record.phone || record.id,
    fields: [
      { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
      { label: t('fields.email'), value: record.email },
      { label: t('fields.emailVerified'), value: verified(record.emailVerifiedAt) },
      { label: t('fields.phone'), value: record.phone },
      { label: t('fields.phoneVerified'), value: verified(record.phoneVerifiedAt) },
      { label: t('fields.language'), value: record.language },
      { label: t('fields.city'), value: record.homeCityId },
      { label: t('fields.createdAt'), value: when(record.createdAt) },
      { label: t('fields.lastLoginAt'), value: when(record.lastLoginAt) },
      { label: t('fields.lastSeenAt'), value: when(record.lastSeenAt) },
      { label: t('fields.firstSeenAt'), value: when(record.firstSeenAt) },
      { label: t('fields.platforms'), value: record.platforms.join(', ') },
      { label: t('fields.staffPermissions'), value: record.platformPermissions > 0 ? String(record.platformPermissions) : null },
      { label: t('fields.sessionsRevokedBefore'), value: when(record.revokedBefore) },
      { label: t('fields.deletedAt'), value: when(record.deletedAt) },
      { label: t('fields.anonymizedAt'), value: when(record.anonymizedAt) },
    ],
    figures: [
      { label: t('figures.devices'), value: number.format(figures.devices), icon: <Laptop /> },
      { label: t('figures.logins'), value: `${number.format(figures.logins)} / ${number.format(figures.failedLogins)}`, icon: <LogIn /> },
      { label: t('figures.views'), value: `${number.format(figures.views)} (${number.format(figures.postsViewed)})`, icon: <Eye /> },
      { label: t('figures.favourites'), value: number.format(figures.favourites), icon: <Heart /> },
      { label: t('figures.following'), value: number.format(figures.following), icon: <UserPlus /> },
      { label: t('figures.reveals'), value: number.format(figures.reveals), icon: <Phone /> },
      { label: t('figures.messages'), value: number.format(figures.messages), icon: <MessageSquare /> },
      { label: t('figures.unreadNotifications'), value: number.format(figures.unreadNotifications), icon: <Bell /> },
    ],
  };
};
