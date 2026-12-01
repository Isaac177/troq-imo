import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { toast } from '@mungini/ui-web';
import { deleteAccount } from '@/services/account/account.api';
import type { AccountData } from '@/types/account/account';

type Copy = (key: string, options?: Record<string, string | number>) => string;

const errorKey = (code: string): string => {
  if (code === 'IDENTITY_PASSWORD_INVALID') return 'invalidPassword';
  if (code === 'ACCOUNT_OWNER_PRIMARY') return 'ownerPrimary';
  if (code === 'AUTH_RATE_LIMITED') return 'rateLimited';
  return 'generic';
};

export const useDeleteAccount = (account: AccountData | null) => {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { client, logout } = useSession();
  const t = i18n.getFixedT(i18n.language, 'guestAccount') as unknown as Copy;
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const months = account?.retentionMonths ?? 6;
  const owners = account?.primaryOwners ?? [];

  const close = (next: boolean) => {
    if (busy) return;
    setOpen(next);
    if (!next) {
      setPassword('');
      setUnderstood(false);
      setError(null);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!understood || !password) return;
    setBusy(true);
    setError(null);
    try {
      const code = await deleteAccount(client, password);
      if (code) {
        setError(t(`privacy.errors.${errorKey(code)}`));
        return;
      }
      toast({ title: t('privacy.deleted'), tone: 'success' });
      await logout();
      router.replace('/');
    } catch {
      setError(t('privacy.errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return {
    open,
    setOpen: close,
    password,
    setPassword,
    understood,
    setUnderstood,
    busy,
    error,
    submit,
    blocked: owners.length > 0,
    canSubmit: understood && password.length > 0 && !busy,
    labels: {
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
    },
  };
};
