'use client';

import { MessageSquare } from 'lucide-react';
import { Button, Dialog, Textarea } from '@mungini/ui-web';
import { usePostMessage } from '@/hooks/posts/usePostMessage';

type Props = { offerId: string };

export default function MessageOwner({ offerId }: Props) {
  const view = usePostMessage(offerId);

  return (
    <>
      <Button variant="outline" className="w-full" icon={<MessageSquare />} onClick={() => view.setOpen(true)}>
        {view.labels.open}
      </Button>
      <Dialog
        open={view.open}
        onOpenChange={view.setOpen}
        title={view.labels.title}
        description={view.labels.hint}
        footer={
          <Button variant="primary" loading={view.busy} disabled={!view.canSend} onClick={() => void view.send()}>
            {view.labels.send}
          </Button>
        }
      >
        <Textarea rows={5} value={view.message} onChange={(event) => view.setMessage(event.target.value)} placeholder={view.labels.placeholder} aria-label={view.labels.title} />
      </Dialog>
    </>
  );
}
