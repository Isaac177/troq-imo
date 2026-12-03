import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';
import { useAuthFormError } from '@/hooks/auth/useAuthFormError';

export const useAuthLoginForm = (onSuccess: () => void) => {
  const { draft, guard, login } = useAuthFlowContext();
  const t = useAuthCopy();
  const error = useAuthFormError(login.errorKey, guard);

  return {
    guard,
    trust: guard.trust,
    password: draft.password,
    setPassword: draft.setPassword,
    busy: login.busy,
    locked: guard.lockedSeconds > 0,
    error,
    submit: () => void login.submit(onSuccess),
    labels: { password: t('fields.password'), submit: t('actions.signIn'), show: t('actions.showPassword'), hide: t('actions.hidePassword') },
  };
};
