import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';
import type { AuthIntentKind } from '@/types/auth/auth';
import type { AccountSection } from '@/types/account/sections';
import type { ShellRoute } from '@/types/navigation/routes';
import type { ShellTab } from '@/types/navigation/shellTabs';

const promptKinds: Record<ShellTab, AuthIntentKind> = {
  home: 'generic',
  recent: 'generic',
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
  const [stack, setStack] = useState<ShellRoute[]>([]);

  useEffect(() => subscribeShellNavigation((target) => setTab(target.tab)), []);

  const authenticated = status === 'authenticated';

  return {
    tab,
    loading: status === 'loading',
    authenticated,
    promptKind: promptKinds[tab],
    title: t(`tabs.${tab}`),
    needsLogin: tab !== 'home' && tab !== 'saved' && tab !== 'recent' && tab !== 'account' && !authenticated,
    immersive: categoriesOpen || stack.length > 0,
    setCategoriesOpen,
    stack,
    openPost: (id: string) => setStack((current) => [...current, { kind: 'post', id }]),
    openSeller: (id: string) => setStack((current) => [...current, { kind: 'seller', id }]),
    openCategory: (code: string) => setStack((current) => [...current, { kind: 'category', id: code }]),
    openSection: (kind: AccountSection) => setStack((current) => [...current, { kind, id: kind }]),
    openChat: (id: string) => setStack((current) => [...current, { kind: 'chat', id }]),
    closeTop: () => setStack((current) => current.slice(0, -1)),
    changeTab: setTab,
    openNotifications: () => setTab('notifications'),
  };
};
