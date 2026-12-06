import type { FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';
import { useAuthFormError } from '@/hooks/auth/useAuthFormError';

export const useAuthLoginForm = (onSuccess: () => void) => {
  const { draft, guard, login } = useAuthFlowContext();
  const t = useAuthCopy();
  const { i18n } = useTranslation();
  const error = useAuthFormError(login.errorKey, guard);

  return {
    guard,
    trust: guard.trust,
    password: draft.password,
    setPassword: draft.setPassword,
    busy: login.busy,
    locked: guard.lockedSeconds > 0,
    error,
    submit: (event: FormEvent) => login.submit(event, onSuccess),
    labels: {
      password: t('fields.password'),
      submit: t('actions.signIn'),
      forgot: i18n.getFixedT(i18n.language, 'passwordReset')('link') as string,
    },
  };
};
