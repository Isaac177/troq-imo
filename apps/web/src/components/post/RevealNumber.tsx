'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { usePostReveal } from '@/hooks/posts/usePostReveal';

type Props = { offerId: string; mask: string | null | undefined; title: string };

export default function RevealNumber({ offerId, mask, title }: Props) {
  const view = usePostReveal(offerId, mask, title);

  if (!view.available) return null;

  if (view.revealed) {
    return (
      <div className="flex flex-col gap-2">
        <Button asChild variant="primary" className="w-full justify-between">
          <a href={view.callHref}>
            <span className="flex items-center gap-2">
              <Phone aria-hidden="true" />
              {view.labels.call}
            </span>
            <span className="tabular-nums">{view.display}</span>
          </a>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <a href={view.chatHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            {view.labels.chat}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <Button variant="primary" className="w-full justify-between" loading={view.busy} onClick={() => void view.reveal()}>
      <span className="flex items-center gap-2 tabular-nums">
        <Phone aria-hidden="true" />
        {view.display}
      </span>
      <span className="font-normal opacity-90">{view.labels.reveal}</span>
    </Button>
  );
}
