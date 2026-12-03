import { useAuthDraft } from '@/hooks/auth/useAuthDraft';
import { useBotGuard } from '@/hooks/auth/useBotGuard';
import { useLoginFlow } from '@/hooks/auth/useLoginFlow';
import { useRegisterFlow } from '@/hooks/auth/useRegisterFlow';

export const useAuthFlow = (active: boolean) => {
  const draft = useAuthDraft();
  const guard = useBotGuard(`${active}:${draft.tab}:${draft.channel}`);
  const login = useLoginFlow(draft, guard);
  const register = useRegisterFlow(draft, guard, active);
  const { clearError: clearLogin } = login;
  const { clearError: clearRegister } = register;

  return {
    draft,
    guard,
    login,
    register,
    clearErrors: () => {
      clearLogin();
      clearRegister();
    },
  };
};

export type AuthFlow = ReturnType<typeof useAuthFlow>;
