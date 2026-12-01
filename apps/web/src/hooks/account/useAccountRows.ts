import { useTranslation } from '@mungini/i18n';
import { formatDateTime } from '@mungini/utils';
import { cityTimeZone } from '@/utils/posts/dates';
import type { AccountData } from '@/types/account/account';

type Copy = (key: string, options?: Record<string, string | number>) => string;

export type AccountRow = { key: string; label: string; value: string; state?: 'verified' | 'unverified'; stateLabel?: string };

export const useAccountRows = (account: AccountData | null) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestAccount') as unknown as Copy;
  const guest = i18n.getFixedT(i18n.language, 'guest') as unknown as Copy;
  if (!account) return { rows: [] as AccountRow[], title: t('data.title'), hint: t('data.hint') };
  const zone = cityTimeZone(account.city);
  const verified = (flag: boolean) => ({ state: flag ? ('verified' as const) : ('unverified' as const), stateLabel: t(flag ? 'data.verified' : 'data.unverified') });
  const rows: AccountRow[] = [
    { key: 'name', label: t('data.name'), value: [account.firstName, account.lastName].filter(Boolean).join(' ') || t('data.notSet') },
    { key: 'email', label: t('data.email'), value: account.email || t('data.notSet'), ...(account.email ? verified(account.emailVerified) : {}) },
    { key: 'phone', label: t('data.phone'), value: account.phone ? `+${account.phone.replace(/\D/g, '')}` : t('data.notSet'), ...(account.phone ? verified(account.phoneVerified) : {}) },
    { key: 'city', label: t('data.city'), value: account.city },
    { key: 'language', label: t('data.language'), value: guest(`languages.${account.preferredLanguage}`) },
    { key: 'since', label: t('data.memberSince'), value: formatDateTime(account.memberSince, zone) },
    { key: 'login', label: t('data.lastLogin'), value: account.lastLoginAt ? formatDateTime(account.lastLoginAt, zone) : t('data.never') },
  ];
  return { rows, title: t('data.title'), hint: t('data.hint') };
};
