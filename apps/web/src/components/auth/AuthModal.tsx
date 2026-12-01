'use client';

import { Dialog } from '@mungini/ui-web';
import AuthPanel from '@/components/auth/AuthPanel';
import { useAuthModal } from '@/hooks/auth/useAuthModal';

export default function AuthModal() {
  const modal = useAuthModal();

  return (
    <Dialog open={modal.open} onOpenChange={modal.onOpenChange} title={modal.title} description={modal.description} size="sm">
      <AuthPanel onSuccess={modal.complete} />
    </Dialog>
  );
}
