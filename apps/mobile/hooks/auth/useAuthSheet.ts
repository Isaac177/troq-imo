import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthGate } from '@/hooks/auth/useAuthGate';

export const useAuthSheet = () => {
  const gate = useAuthGate();
  const t = useAuthCopy();

  return {
    open: gate.isOpen,
    close: gate.close,
    complete: gate.complete,
    title: t('title'),
    closeLabel: t('actions.close'),
  };
};
