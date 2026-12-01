import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
import { prepareFitImage, type PreparedImage } from '../avatar/resizeImage';

export const CHAT_BODY_LIMIT = 2000;

type Attachment = { prepared: PreparedImage; preview: string };

export const useChatComposer = (onSend: (body: string, image?: PreparedImage) => Promise<boolean>, disabled: boolean) => {
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [imageError, setImageError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const trimmed = text.trim();
  const validText = trimmed.length <= CHAT_BODY_LIMIT && (trimmed.length > 0 || attachment !== null);
  const canSend = !disabled && validText;

  useEffect(() => () => {
    if (attachment) URL.revokeObjectURL(attachment.preview);
  }, [attachment]);

  const submit = async () => {
    if (!canSend) return;
    const sent = await onSend(trimmed, attachment?.prepared);
    if (sent) {
      setText('');
      setAttachment(null);
    }
  };

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImageError(false);
    try {
      const prepared = await prepareFitImage(file);
      setAttachment({ prepared, preview: URL.createObjectURL(file) });
    } catch {
      setImageError(true);
    }
  };

  return {
    text,
    setText,
    canSend,
    attachment: attachment?.preview ?? null,
    imageError,
    input,
    openPicker: () => input.current?.click(),
    removeImage: () => setAttachment(null),
    pick,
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
