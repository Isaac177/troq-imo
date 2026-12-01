'use client';

import { ChatThread } from '@mungini/ui-web';
import { useThreadPane } from '@/hooks/messages/useThreadPane';

type Props = { conversationId: string | null; onActivity?: () => void };

export default function ThreadPane({ conversationId, onActivity }: Props) {
  const view = useThreadPane(conversationId, onActivity);

  return (
    <ChatThread
      bubbles={view.bubbles}
      labels={view.labels}
      loading={view.thread.loading}
      sending={view.thread.sending}
      closed={view.closed}
      error={view.thread.error}
      hasEarlier={view.thread.hasEarlier}
      onEarlier={() => void view.thread.earlier()}
      onRetry={() => void view.thread.reload()}
      onSend={view.thread.send}
    />
  );
}
