import { useState, type FormEvent, type KeyboardEvent } from 'react';

export const CHAT_BODY_LIMIT = 2000;

export const useChatComposer = (onSend: (body: string) => Promise<boolean>, disabled: boolean) => {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  const canSend = !disabled && trimmed.length > 0 && trimmed.length <= CHAT_BODY_LIMIT;

  const submit = async () => {
    if (!canSend) return;
    const sent = await onSend(trimmed);
    if (sent) setText('');
  };

  return {
    text,
    setText,
    canSend,
    onSubmit: (event: FormEvent) => {
      event.preventDefault();
      void submit();
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        void submit();
      }
    },
  };
};
