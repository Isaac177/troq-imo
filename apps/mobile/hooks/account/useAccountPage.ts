import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { Bell, LayoutGrid, Pencil, Phone, Heart, ShieldAlert, ShieldCheck, useNativeTheme } from '@mungini/ui-native';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { useAccountPreferences } from '@/hooks/account/useAccountPreferences';
import { useAccountScreen } from '@/hooks/account/useAccountScreen';

const initialsOf = (first: string, last: string, fallback: string) => {
  const letters = [first, last].map((part) => [...part.trim()][0] ?? '').join('');
  return (letters || [...fallback.trim()][0] || '').toUpperCase();
};

export const useAccountPage = () => {
  const profile = useAccountScreen();
  const preferences = useAccountPreferences();
  const gate = useAuthGate();
  const { t } = useTranslation('mobile');
  const { t: tGuest } = useTranslation('guestAuth');
  const { t: tCommon } = useTranslation('common');
  const { t: tAccount } = useTranslation('guestAccount');
  const { t: tHost } = useTranslation('mobileHost');
  const host = useOwnerContext();
  const colors = useNativeTheme();
  const [editOpen, setEditOpen] = useState(false);
  const user = profile.user;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ');

  return {
    profile,
    preferences,
    signedIn: Boolean(user),
    iconColor: colors.mutedForeground,
    displayName: name || user?.email || user?.phone || '',
    contact: user?.email || user?.phone || '',
    initials: initialsOf(user?.firstName ?? '', user?.lastName ?? '', user?.email ?? ''),
    editOpen,
    openEdit: () => setEditOpen(true),
    closeEdit: () => setEditOpen(false),
    openLogin: () => gate.open({ kind: 'account', tab: 'login' }),
    openRegister: () => gate.open({ kind: 'account', tab: 'register' }),
    sections: [
      ...(host.canRead ? [{ kind: 'my-posts' as const, label: tHost('menu.myPosts'), icon: LayoutGrid }, { kind: 'drafts' as const, label: tHost('menu.drafts'), icon: Pencil }, { kind: 'host-contact' as const, label: tHost('menu.contact'), icon: Phone }] : []),
      { kind: 'following' as const, label: tAccount('tabs.following'), icon: Heart },
      { kind: 'security' as const, label: tAccount('tabs.security'), icon: ShieldCheck },
      { kind: 'invitations' as const, label: tAccount('tabs.invitations'), icon: Bell },
      { kind: 'privacy' as const, label: tAccount('tabs.privacy'), icon: ShieldAlert },
    ],
    labels: {
      manage: t('account.manage'),
      title: t('account.title'),
      guestTitle: t('account.guestTitle'),
      guestText: t('account.signedOut'),
      signIn: tGuest('tabs.login'),
      register: tGuest('tabs.register'),
      details: t('account.details'),
      editProfile: t('account.editProfile'),
      close: tCommon('close'),
      notifications: t('tabs.notifications'),
    },
  };
};

export type AccountPageView = ReturnType<typeof useAccountPage>;
