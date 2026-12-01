'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import { useSellerReveal } from '@/hooks/sellers/useSellerReveal';

type Props = { ownerId: string; mask: string | null | undefined; name: string };

export default function SellerContact({ ownerId, mask, name }: Props) {
  const view = useSellerReveal(ownerId, mask, name);

  if (!view.available) return null;

  if (view.revealed) {
    return (
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild variant="primary" className="w-full justify-between sm:w-auto sm:gap-4">
          <a href={view.callHref}>
            <span className="flex items-center gap-2">
              <Phone aria-hidden="true" />
              {view.labels.call}
            </span>
            <span className="tabular-nums">{view.display}</span>
          </a>
        </Button>
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <a href={view.chatHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden="true" />
            {view.labels.chat}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <Button variant="outline" className="w-full justify-between sm:w-auto sm:gap-4" loading={view.busy} onClick={view.reveal}>
      <span className="flex items-center gap-2 tabular-nums">
        <Phone aria-hidden="true" />
        {view.display}
      </span>
      <span className="font-normal text-muted-foreground">{view.labels.reveal}</span>
    </Button>
  );
}
