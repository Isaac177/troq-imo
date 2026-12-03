import { useMemo, useState } from 'react';
import type { ChatMessage } from '@mungini/hooks';
import type { PostPhoto } from '@/types/post/post';

export const useChatImageViewer = (messages: ChatMessage[]) => {
  const [openAt, setOpenAt] = useState<number | null>(null);

  const photos = useMemo<PostPhoto[]>(
    () => messages.filter((message) => message.imageUrl).map((message) => ({ id: message.id, url: message.imageUrl as string, alt: message.body })),
    [messages],
  );

  return {
    photos,
    visible: openAt !== null,
    startIndex: openAt ?? 0,
    open: (messageId: string) => {
      const index = photos.findIndex((photo) => photo.id === messageId);
      if (index >= 0) setOpenAt(index);
    },
    close: () => setOpenAt(null),
  };
};
