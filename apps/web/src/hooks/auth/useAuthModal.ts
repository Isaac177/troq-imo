import { useAuthCopy } from '@/hooks/auth/useAuthCopy';
import { useAuthGate } from '@/hooks/auth/useAuthGate';

export const useAuthModal = () => {
  const gate = useAuthGate();
  const t = useAuthCopy();

  return {
    open: gate.isOpen,
    onOpenChange: (next: boolean) => {
      if (!next) gate.close();
    },
    complete: gate.complete,
    title: t('title'),
    description: t(`reasons.${gate.kind}`),
  };
};
