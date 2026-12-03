import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthFlowContext } from '@/hooks/auth/useAuthFlowContext';
import { useAuthFormError } from '@/hooks/auth/useAuthFormError';

export const useAuthRegisterForm = () => {
  const { draft, guard, register } = useAuthFlowContext();
  const t = useAuthCopy();
  const error = useAuthFormError(register.errorKey, guard);

  return {
    draft,
    guard,
    register,
    error,
    locked: guard.lockedSeconds > 0,
    trust: guard.trust,
    stepLabel: t(`steps.${register.step === 1 ? 'contact' : register.step === 2 ? 'code' : 'details'}`),
    codeHint: t(draft.channel === 'email' ? 'hints.codeEmail' : 'hints.codeWhatsapp', { contact: register.contact }),
    labels: {
      sendCode: t('actions.sendCode'),
      verify: t('actions.verify'),
      resend: t('actions.resend'),
      resendIn: t('actions.resendIn', { seconds: register.resendSeconds }),
      changeContact: t('actions.changeContact'),
      createAccount: t('actions.createAccount'),
      code: t('fields.code'),
      firstName: t('fields.firstName'),
      lastName: t('fields.lastName'),
      city: t('fields.city'),
      password: t('fields.password'),
      confirmPassword: t('fields.confirmPassword'),
      passwordHint: t('hints.password'),
      show: t('actions.showPassword'),
      hide: t('actions.hidePassword'),
    },
  };
};
