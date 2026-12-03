import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { useChatApi } from '@/hooks/messages/useChatApi';
import { useChatCopy } from '@/hooks/messages/useChatCopy';

export const usePostMessage = (listingId: string, onOpenChat: (id: string) => void) => {
  const api = useChatApi();
  const chat = useChatCopy();
  const { t } = useTranslation('mobile');
  const gate = useAuthGate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      const conversation = await api.start({ kind: 'POST', subjectId: listingId });
      onOpenChat(conversation.id);
    } catch (failure) {
      const code = failure instanceof Error ? failure.message : '';
      setError(chat(`errors.${code}`, { defaultValue: chat('startFailed') }));
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    error,
    message: () => gate.require({ kind: 'message', action: () => void start() }),
    label: t('messages.contact'),
  };
};
