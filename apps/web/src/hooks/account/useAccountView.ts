import { useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useAccountData } from '@/hooks/account/useAccountData';
import { unlinkDevice } from '@/services/device/device.api';
import { readDeviceId } from '@/utils/device/deviceStore';
import { postDay } from '@/utils/posts/dates';
import { ACCOUNT_TABS, type AccountTab } from '@/types/account/account';

type Copy = (key: string, options?: Record<string, string | number>) => string;

export const useAccountView = () => {
  const { i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { client, session, status, logout } = useSession();
  const t = i18n.getFixedT(i18n.language, 'guestAccount') as unknown as Copy;
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as Copy;
  const data = useAccountData();
  const requested = params.get('tab');
  const tab: AccountTab = ACCOUNT_TABS.find((value) => value === requested) ?? 'profile';
  const { refresh } = data;
  useEffect(() => {
    if (status === 'authenticated') void refresh();
  }, [tab, status, refresh]);
  const user = session?.user;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || user?.phone || '';

  return {
    status,
    session,
    account: data.account,
    failed: data.failed,
    refresh: data.refresh,
    tab,
    name,
    avatarUrl: data.account?.avatarUrl ?? user?.avatarUrl ?? null,
    contact: user?.email || user?.phone || '',
    since: data.account ? postDay(data.account.memberSince, data.account.city) : '',
    setTab: (value: string) => router.replace(`${pathname}?tab=${value}`, { scroll: false }),
    tabs: ACCOUNT_TABS.map((value) => ({
      value,
      label: t(`tabs.${value}`),
      count: value === 'following' && data.account && data.account.following > 0 ? data.account.following : undefined,
    })),
    signOut: async () => {
      const deviceId = readDeviceId();
      if (deviceId) await unlinkDevice(client, deviceId).catch(() => undefined);
      await logout();
      router.replace('/');
    },
    labels: {
      loading: common('loading'),
      title: t('title'),
      signOut: t('signOut'),
      memberSince: t('memberSince'),
      tabs: t('tabsLabel'),
      favorites: t('quickLinks.favorites'),
      trips: t('quickLinks.trips'),
      notifications: t('quickLinks.notifications'),
    },
  };
};
