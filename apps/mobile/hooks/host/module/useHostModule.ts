import { useCallback, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import type { HostEntry, HostRoute, HostTab } from '@/types/host/module';

type Options = { onOpenNotifications: () => void; onOpenPost: (id: string) => void; entry?: HostEntry | null };

export const useHostModule = ({ onOpenNotifications, onOpenPost, entry }: Options) => {
  const { t } = useTranslation('mobileHost');
  const host = useOwnerContext();
  const assistant = useNamespaceCopy('ownerAssistant');
  const [tab, setTab] = useState<HostTab>(entry?.tab ?? 'overview');
  const [stack, setStack] = useState<HostRoute[]>(entry?.route ? [entry.route] : []);

  const push = useCallback((route: HostRoute) => setStack((current) => [...current, route]), []);

  return {
    host,
    tab,
    stack,
    changeTab: setTab,
    closeTop: useCallback(() => setStack((current) => current.slice(0, -1)), []),
    openPost: useCallback((id: string) => push({ kind: 'my-post', id }), [push]),
    editPost: useCallback((id: string) => push({ kind: 'post-edit', id }), [push]),
    newPost: useCallback(() => push({ kind: 'post-edit', id: 'new' }), [push]),
    openDrafts: useCallback(() => push({ kind: 'drafts', id: 'drafts' }), [push]),
    openChat: useCallback((id: string, asHost: boolean) => push({ kind: asHost ? 'host-chat' : 'chat', id }), [push]),
    openContact: useCallback(() => push({ kind: 'host-contact', id: 'contact' }), [push]),
    openPlan: useCallback(() => push({ kind: 'plan', id: 'plan' }), [push]),
    openAssistant: useCallback(() => push({ kind: 'assistant', id: 'assistant' }), [push]),
    openAssistantCredits: useCallback(() => push({ kind: 'assistant-credits', id: 'credits' }), [push]),
    openAssistantTask: useCallback((id: string) => push({ kind: 'assistant-task', id }), [push]),
    openPostNotifications: useCallback(() => push({ kind: 'post-notifications', id: 'posts' }), [push]),
    openTeam: useCallback(() => push({ kind: 'team', id: 'team' }), [push]),
    openNotifications: onOpenNotifications,
    viewPublic: onOpenPost,
    afterSubmit: useCallback(() => {
      setStack((current) => current.slice(0, -1));
      setTab('posts');
    }, []),
    labels: {
      title: t('module.title'),
      tabs: { overview: t('module.tabOverview'), posts: t('module.tabPosts'), messages: t('module.tabMessages'), more: t('module.tabMore') },
      newPost: t('postAd'),
      assistant: assistant('title'),
    },
  };
};

export type HostModuleView = ReturnType<typeof useHostModule>;
