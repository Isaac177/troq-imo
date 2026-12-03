import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';
import type { AuthIntentKind } from '@/types/auth/auth';
import type { ShellTab } from '@/types/navigation/shellTabs';

const promptKinds: Record<ShellTab, AuthIntentKind> = {
  home: 'generic',
  trips: 'booking',
  saved: 'favorite',
  messages: 'message',
  notifications: 'page',
  account: 'account',
};

export const useAppShell = () => {
  const { status } = useSession();
  const { t } = useTranslation('mobile');
  const [tab, setTab] = useState<ShellTab>('home');
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [postId, setPostId] = useState<string | null>(null);

  useEffect(() => subscribeShellNavigation((target) => setTab(target.tab)), []);

  const authenticated = status === 'authenticated';

  return {
    tab,
    loading: status === 'loading',
    authenticated,
    promptKind: promptKinds[tab],
    title: t(`tabs.${tab}`),
    needsLogin: tab !== 'home' && tab !== 'saved' && tab !== 'account' && !authenticated,
    immersive: categoriesOpen || postId !== null,
    setCategoriesOpen,
    postId,
    openPost: setPostId,
    closePost: () => setPostId(null),
    changeTab: setTab,
    openNotifications: () => setTab('notifications'),
  };
};
