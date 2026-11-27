import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { changePassword } from '@/services/account/profile.api';

export const usePasswordEditor = () => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guest') as unknown as (key: string) => string;
  const { client, reload } = useSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const message = (value: string) => {
    if (value === 'IDENTITY_PASSWORD_INVALID') return t('passwordCurrentInvalid');
    if (value === 'MALFORMED_REQUEST') return t('passwordInvalid');
    if (value === 'AUTH_REQUIRED') return t('authRequired');
    return t('passwordChangeError');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError(t('passwordFieldsRequired'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }
    setBusy(true);
    try {
      await changePassword(client, { currentPassword, newPassword });
      await reload();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice(t('passwordChanged'));
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const changeCurrentPassword = (event: ChangeEvent<HTMLInputElement>) => setCurrentPassword(event.target.value);
  const changeNewPassword = (event: ChangeEvent<HTMLInputElement>) => setNewPassword(event.target.value);
  const changeConfirmPassword = (event: ChangeEvent<HTMLInputElement>) => setConfirmPassword(event.target.value);

  return {
    currentPassword,
    newPassword,
    confirmPassword,
    busy,
    error,
    notice,
    save,
    changeCurrentPassword,
    changeNewPassword,
    changeConfirmPassword,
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
