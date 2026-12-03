import type { BotGuard } from '@/hooks/auth/useBotGuard';
import { useAuthCopy } from '@/hooks/auth/useAuthCopy';

export const useAuthFormError = (errorKey: string | null, guard: BotGuard): string | null => {
  const t = useAuthCopy();
  if (guard.lockedSeconds > 0) return t('errors.locked', { seconds: guard.lockedSeconds });
  return errorKey ? t(`errors.${errorKey}`) : null;
};
