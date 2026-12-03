import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';
import type { ShellTab } from '@/types/navigation/shellTabs';

export const useAppShell = () => {
  const { status } = useSession();
  const [tab, setTab] = useState<ShellTab>('home');

  useEffect(() => subscribeShellNavigation((target) => setTab(target.tab)), []);

  const authenticated = status === 'authenticated';

  return {
    tab,
    loading: status === 'loading',
    authenticated,
    needsLogin: tab !== 'home' && !authenticated,
    changeTab: setTab,
    openNotifications: () => setTab('notifications'),
  };
};
