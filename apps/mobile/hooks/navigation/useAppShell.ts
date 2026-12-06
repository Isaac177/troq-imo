import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { becomeOwner } from '@/services/host/becomeOwner.api';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useIncomingLinks } from '@/hooks/links/useIncomingLinks';
import { useScreenTracking } from '@/hooks/navigation/useScreenTracking';
import type { ShellTarget } from '@/utils/notifications/deepLink';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';
import type { AuthIntentKind } from '@/types/auth/auth';
import type { AccountSection } from '@/types/account/sections';
import type { HostEntry } from '@/types/host/module';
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
  const { status, client, reload } = useSession();
  const { t } = useTranslation('mobile');
  const { t: tHost } = useTranslation('mobileHost');
  const [posting, setPosting] = useState(false);
  const [hostOpen, setHostOpen] = useState(false);
  const gate = useAuthGate();
  const host = useOwnerContext();
  const [tab, setTab] = useState<ShellTab>('home');
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [stack, setStack] = useState<ShellRoute[]>([]);
  const [hostEntry, setHostEntry] = useState<HostEntry | null>(null);
  const [hostKey, setHostKey] = useState(0);
  const [target, setTarget] = useState<ShellTarget | null>(null);

  useScreenTracking(tab, stack);
  useIncomingLinks();

  useEffect(() => subscribeShellNavigation(setTarget), []);

  const ready = status !== 'loading';
  const canHost = host.canRead && host.ownerId !== null;

  useEffect(() => {
    if (!target || !ready) return;
    setTarget(null);
    if (target.kind === 'tab') {
      setHostOpen(false);
      setTab(target.tab);
      return;
    }
    if (target.kind === 'post') {
      setHostOpen(false);
      setStack((current) => [...current, { kind: 'post', id: target.id }]);
      return;
    }
    if (target.kind === 'seller' || target.kind === 'category') {
      setHostOpen(false);
      setStack((current) => [...current, { kind: target.kind, id: target.id }]);
      return;
    }
    if (target.kind === 'search') {
      setHostOpen(false);
      setStack((current) => (current.some((route) => route.kind === 'search') ? current : [...current, { kind: 'search', id: 'search' }]));
      return;
    }
    if (target.kind === 'chat') {
      setHostOpen(false);
      setStack((current) => [...current, { kind: 'chat', id: target.id }]);
      return;
    }
    if (!canHost) {
      setTab('notifications');
      return;
    }
    setStack([]);
    setHostEntry({ tab: target.tab, route: target.route });
    setHostKey((value) => value + 1);
    setHostOpen(true);
  }, [target, ready, canHost]);

  const authenticated = status === 'authenticated';

  return {
    tab,
    authenticated,
    promptKind: promptKinds[tab],
    title: t(`tabs.${tab}`),
    needsLogin: status !== 'loading' && tab !== 'home' && tab !== 'saved' && tab !== 'recent' && tab !== 'account' && !authenticated,
    immersive: categoriesOpen || stack.length > 0 || hostOpen,
    hostOpen,
    openHost: () => {
      setHostEntry(null);
      setHostOpen(true);
    },
    hostEntry,
    hostKey,
    closeHost: () => setHostOpen(false),
    openHostNotifications: () => {
      setHostOpen(false);
      setTab('notifications');
    },
    setCategoriesOpen,
    stack,
    openPost: (id: string) => setStack((current) => [...current, { kind: 'post', id }]),
    openSeller: (id: string) => setStack((current) => [...current, { kind: 'seller', id }]),
    openSearch: () => setStack((current) => (current.some((route) => route.kind === 'search') ? current : [...current, { kind: 'search', id: 'search' }])),
    openCategory: (code: string) => setStack((current) => [...current, { kind: 'category', id: code }]),
    openSection: (kind: AccountSection) => setStack((current) => [...current, { kind, id: kind }]),
    posting,
    openPostFlow: () => {
      if (posting || !gate.require({ kind: 'account' })) return;
      if (host.canWrite) {
        setStack((current) => [...current, { kind: 'post-edit', id: 'new' }]);
        return;
      }
      setPosting(true);
      void (async () => {
        const result = await becomeOwner(client);
        if (result.error) {
          Alert.alert(tHost('gate.error'));
          return;
        }
        await client.refresh();
        await reload();
        setStack((current) => [...current, { kind: 'post-edit', id: 'new' }]);
      })().finally(() => setPosting(false));
    },
    openPostNotifications: () => setStack((current) => [...current, { kind: 'notification-settings', id: 'posts' }]),
    openMyPosts: () => setStack((current) => [...current, { kind: 'my-posts', id: 'my-posts' }]),
    openMyPost: (id: string) => setStack((current) => [...current, { kind: 'my-post', id }]),
    editPost: (id: string) => setStack((current) => [...current, { kind: 'post-edit', id }]),
    openDrafts: () => setStack((current) => [...current, { kind: 'drafts', id: 'drafts' }]),
    afterSubmit: () => setStack((current) => [...current.slice(0, -1), { kind: 'my-posts', id: 'my-posts' }]),
    replaceTop: (route: ShellRoute) => setStack((current) => [...current.slice(0, -1), route]),
    host,
    openChat: (id: string, host = false) => setStack((current) => [...current, { kind: host ? 'host-chat' : 'chat', id }]),
    closeTop: () => setStack((current) => current.slice(0, -1)),
    changeTab: setTab,
    openNotifications: () => setTab('notifications'),
    openMessages: () => setTab('messages'),
    messagesLabel: t('tabs.messages'),
  };
};

export type AppShellView = ReturnType<typeof useAppShell>;
