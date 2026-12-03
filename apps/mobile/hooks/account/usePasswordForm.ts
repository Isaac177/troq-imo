import { useState } from 'react';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { changePassword } from '@/services/account/security.api';

export const usePasswordForm = () => {
  const { client, reload } = useSession();
  const t = useNamespaceCopy('guest');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const message = (code: string) => {
    if (code === 'IDENTITY_PASSWORD_INVALID') return t('passwordCurrentInvalid');
    if (code === 'MALFORMED_REQUEST') return t('passwordInvalid');
    if (code === 'AUTH_REQUIRED') return t('authRequired');
    return t('passwordChangeError');
  };

  const save = async () => {
    if (busy) return;
    setError(null);
    setNotice(null);
    if (!current.trim() || !next.trim() || !confirm.trim()) {
      setError(t('passwordFieldsRequired'));
      return;
    }
    if (next !== confirm) {
      setError(t('passwordMismatch'));
      return;
    }
    setBusy(true);
    try {
      await changePassword(client, { currentPassword: current, newPassword: next });
      await reload();
      setCurrent('');
      setNext('');
      setConfirm('');
      setNotice(t('passwordChanged'));
      void haptic.confirm();
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
      void haptic.failure();
    } finally {
      setBusy(false);
    }
  };

  return {
    current,
    next,
    confirm,
    setCurrent,
    setNext,
    setConfirm,
    busy,
    error,
    notice,
    save: () => void save(),
    labels: {
      title: t('passwordTitle'),
      hint: t('passwordHint'),
      current: t('currentPassword'),
      next: t('newPassword'),
      confirm: t('confirmPassword'),
      submit: t('passwordSave'),
      saving: t('passwordSaving'),
    },
  };
};

export type PasswordFormView = ReturnType<typeof usePasswordForm>;
