'use client';

import { MessageSquare } from 'lucide-react';
import { Button, Dialog } from '@mungini/ui-web';
import ThreadPane from '@/components/messages/ThreadPane';
import { usePostMessage } from '@/hooks/posts/usePostMessage';

type Props = { offerId: string };

export default function MessageOwner({ offerId }: Props) {
  const view = usePostMessage(offerId);

  return (
    <>
      <Button variant="outline" className="w-full" icon={<MessageSquare />} onClick={() => view.setOpen(true)}>
        {view.labels.open}
      </Button>
      <Dialog open={view.open} onOpenChange={view.setOpen} title={view.labels.title} description={view.labels.hint}>
        <div className="h-[60dvh] min-h-[320px]">
          <ThreadPane conversationId={view.conversationId} />
        </div>
      </Dialog>
    </>
  );
}
