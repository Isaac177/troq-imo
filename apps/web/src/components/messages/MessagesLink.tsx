'use client';

import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import { Button, UnreadBadge } from '@mungini/ui-web';
import { useMessagesLink } from '@/hooks/messages/useMessagesLink';

export default function MessagesLink() {
  const link = useMessagesLink();

  return (
    <Button asChild variant="ghost" size="icon" aria-label={link.label} title={link.label} className="relative">
      <Link href="/messages">
        <MessageSquare />
        <UnreadBadge count={link.count} className="absolute -right-1 -top-1" />
      </Link>
    </Button>
  );
}
