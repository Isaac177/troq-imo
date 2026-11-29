import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { changePassword } from '@/services/settings/settings.api';

export const usePasswordEditor = () => {
  const { t } = useTranslation('ownerSettings');
  const translate = t as unknown as (key: string) => string;
  const { client, reload } = useSession();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const message = (value: string) => {
    if (value === 'IDENTITY_PASSWORD_INVALID') return translate('passwordCurrentInvalid');
    if (value === 'MALFORMED_REQUEST') return translate('passwordInvalid');
    if (value === 'AUTH_REQUIRED') return translate('authRequired');
    return translate('passwordChangeError');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setNotice(null);
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError(translate('passwordRequired'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(translate('passwordMismatch'));
      return;
    }
    setBusy(true);
    try {
      const result = await changePassword(client, { currentPassword, newPassword });
      if (result.error) {
        setError(message(result.error));
        return;
      }
      await reload();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice(translate('passwordChanged'));
    } catch {
      setError(translate('passwordChangeError'));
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
      title: translate('passwordTitle'),
      hint: translate('passwordHint'),
      current: translate('currentPassword'),
      next: translate('newPassword'),
      confirm: translate('confirmPassword'),
      submit: translate('passwordSave'),
      saving: translate('passwordSaving'),
    },
  };
};
