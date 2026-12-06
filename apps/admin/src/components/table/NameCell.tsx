import type { ReactNode } from 'react';
import { Avatar, cn } from '@mungini/ui-web';
import { useProfileImage } from '@/hooks/profileImages/useProfileImage';

type Props = { name: string; ownerId?: string | null; userId?: string | null; src?: string | null; className?: string; children?: ReactNode };

export default function NameCell({ name, ownerId, userId, src, className, children }: Props) {
  const owner = useProfileImage('owner', ownerId, src);
  const user = useProfileImage('user', ownerId ? null : userId, src);
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={name || '?'} src={owner ?? user} size="sm" />
      <span className={cn('truncate font-medium', className)}>{children ?? name}</span>
    </span>
  );
}
