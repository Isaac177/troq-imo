import { Banknote, Bot, Building2, CalendarDays, Eye, Heart, Megaphone, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { StatusDot } from '@mungini/ui-web';
import { statusToneFor } from '@mungini/theme/tones';
import { formatCdf, formatDateTime } from '@mungini/utils';
import type { Field } from '@/components/detail/FieldGrid';
import type { OwnerDetailView } from './useOwnerDetail';

export type Figure = { label: string; value: string; icon: ReactNode };

export const useOwnerOverview = (view: OwnerDetailView): { fields: Field[]; figures: Figure[] } => {
  const record = view.record;
  if (!record) return { fields: [], figures: [] };
  const t = view.t;
  const when = (value: string | null) => (value ? formatDateTime(value, view.labels.timezone) : null);
  const number = new Intl.NumberFormat(view.labels.language === 'fr' ? 'fr-FR' : 'en-US');
  const money = (value: number | null) => (value === null ? '-' : formatCdf(value, view.labels.language, 0));
  const figures = record.figures;
  const trust = record.trust;
  return {
    fields: [
      { label: t('fields.kind'), value: view.lookup('kinds', record.kind) },
      { label: t('fields.status'), value: <StatusDot tone={statusToneFor(record.status)} label={view.labels.status(record.status)} /> },
      { label: t('fields.city'), value: record.cityId },
      { label: t('fields.createdAt'), value: when(record.createdAt) },
      { label: t('fields.lastActiveAt'), value: when(record.lastActiveAt) },
      { label: t('fields.phone'), value: record.guestContactPhone },
      { label: t('fields.email'), value: record.guestContactEmail },
      { label: t('fields.whatsapp'), value: record.whatsappNumber },
      { label: t('fields.plan'), value: record.plan ? `${record.plan.name} (${view.labels.status(record.plan.status)})` : null },
      { label: t('fields.planEnds'), value: when(record.plan?.endsAt ?? null) },
      { label: t('fields.verification'), value: trust ? view.lookup('statuses', trust.verificationLevel) : null },
      { label: t('fields.strikes'), value: trust ? String(trust.strikes) : null },
      { label: t('fields.limitedUntil'), value: when(trust?.limitedUntil ?? null) },
      { label: t('fields.responseRate'), value: trust?.responseRate == null ? null : `${Math.round(trust.responseRate * 100)}% (${trust.responseSample ?? 0})` },
      { label: t('fields.commissionRate'), value: figures.commissionRateBps === null ? null : `${(figures.commissionRateBps / 100).toFixed(2)}%` },
      { label: t('fields.commissionBalance'), value: figures.commissionBalance === null ? null : money(figures.commissionBalance) },
      ...(record.deletedAt
        ? [
            { label: t('fields.deletedAt'), value: when(record.deletedAt) },
            { label: t('fields.deletedFrom'), value: record.deletedFromStatus ? view.labels.status(record.deletedFromStatus) : null },
            { label: t('fields.deletionReason'), value: record.deletionReason },
          ]
        : []),
    ],
    figures: [
      { label: t('figures.members'), value: number.format(figures.activeMembers), icon: <Users /> },
      { label: t('figures.properties'), value: number.format(figures.properties), icon: <Building2 /> },
      { label: t('figures.posts'), value: `${number.format(figures.livePosts)} / ${number.format(figures.posts)}`, icon: <Megaphone /> },
      { label: t('figures.reservations'), value: number.format(figures.reservations), icon: <CalendarDays /> },
      { label: t('figures.views'), value: number.format(figures.views), icon: <Eye /> },
      { label: t('figures.favourites'), value: number.format(figures.favourites), icon: <Heart /> },
      { label: t('figures.assistantCredits'), value: number.format(figures.assistantCredits), icon: <Bot /> },
      { label: t('figures.commissionBalance'), value: money(figures.commissionBalance), icon: <Banknote /> },
    ],
  };
};
