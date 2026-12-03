import { useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic, useNativeTheme } from '@mungini/ui-native';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { deleteAccount, getAccount } from '@/services/account/privacy.api';
import type { AccountData } from '@/types/account/sections';

const errorKey = (code: string): string => {
  if (code === 'IDENTITY_PASSWORD_INVALID') return 'invalidPassword';
  if (code === 'ACCOUNT_OWNER_PRIMARY') return 'ownerPrimary';
  if (code === 'AUTH_RATE_LIMITED') return 'rateLimited';
  return 'generic';
};

export const usePrivacyScreen = () => {
  const { client, logout } = useSession();
  const { t: tCommon } = useTranslation('common');
  const t = useNamespaceCopy('guestAccount');
  const colors = useNativeTheme();
  const [account, setAccount] = useState<AccountData | null>(null);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void getAccount(client)
      .then((value) => {
        if (live) setAccount(value);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client]);

  const months = account?.retentionMonths ?? 6;
  const owners = account?.primaryOwners ?? [];

  const close = () => {
    if (busy) return;
    setOpen(false);
    setPassword('');
    setUnderstood(false);
    setError(null);
  };

  const submit = async () => {
    if (!understood || !password || busy) return;
    setBusy(true);
    setError(null);
    try {
      const code = await deleteAccount(client, password);
      if (code) {
        setError(t(`privacy.errors.${errorKey(code)}`));
        void haptic.failure();
        return;
      }
      await logout();
    } catch {
      setError(t('privacy.errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return {
    open,
    openDialog: () => setOpen(true),
    close,
    password,
    setPassword,
    understood,
    toggleUnderstood: () => setUnderstood((value) => !value),
    busy,
    error,
    submit: () => void submit(),
    blocked: owners.length > 0,
    ready: account !== null,
    mutedColor: colors.mutedForeground,
    dangerColor: colors.destructive,
    canSubmit: understood && password.length > 0 && !busy,
    labels: {
      title: t('tabs.privacy'),
      retentionTitle: t('privacy.retentionTitle'),
      retention: t('privacy.retention', { months }),
      dangerTitle: t('privacy.dangerTitle'),
      dangerHint: t('privacy.dangerHint'),
      deleteTitle: t('privacy.deleteTitle'),
      deleteHint: t('privacy.deleteHint'),
      deleteAction: t('privacy.deleteAction'),
      blockedTitle: t('privacy.blockedTitle'),
      blockedHint: t('privacy.blockedHint', { owners: owners.join(', ') }),
      dialogTitle: t('privacy.dialogTitle'),
      dialogDescription: t('privacy.dialogDescription', { months }),
      password: t('privacy.passwordLabel'),
      understand: t('privacy.understand'),
      cancel: t('privacy.cancel'),
      confirm: t('privacy.confirm'),
      close: tCommon('close'),
      back: tCommon('back'),
    },
  };
};

export type PrivacyScreenView = ReturnType<typeof usePrivacyScreen>;
