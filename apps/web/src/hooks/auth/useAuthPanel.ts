import { useState } from 'react';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';
import type { AuthChannel, AuthTab } from '@/types/auth/auth';

export const useAuthPanel = () => {
  const { draft, clearErrors, register } = useAuthFlowContext();
  const t = useAuthCopy();
  const [forgot, setForgot] = useState(false);

  return {
    forgot,
    openForgot: () => {
      clearErrors();
      setForgot(true);
    },
    closeForgot: () => setForgot(false),
    tab: draft.tab,
    channel: draft.channel,
    channelLocked: draft.tab === 'register' && register.step > 1,
    setTab: (value: string) => {
      clearErrors();
      draft.setTab(value as AuthTab);
    },
    setChannel: (value: string) => {
      clearErrors();
      draft.setChannel(value as AuthChannel);
    },
    tabs: [
      { value: 'login', label: t('tabs.login') },
      { value: 'register', label: t('tabs.register') },
    ],
    channels: [
      { value: 'email', label: t('channels.email') },
      { value: 'whatsapp', label: t('channels.whatsapp') },
    ],
    legal: {
      prefix: t('legal.prefix'),
      terms: t('legal.terms'),
      and: t('legal.and'),
      privacy: t('legal.privacy'),
    },
    labels: { tabs: t('tabsLabel'), channels: t('channelLabel'), title: t('title'), subtitle: t('subtitle') },
  };
};
