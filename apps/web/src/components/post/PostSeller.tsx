import Link from 'next/link';
import { BadgeCheck, ChevronRight, UserRound } from 'lucide-react';
import { textTones } from '@mungini/theme/tones';
import { cn } from '@mungini/ui-web';

type Props = { title: string; name: string; since: string; sinceLabel: string; verified: boolean; verifiedLabel: string; href: string; actionLabel: string };

export default function PostSeller({ title, name, since, sinceLabel, verified, verifiedLabel, href, actionLabel }: Props) {
  return (
    <Link href={href} aria-label={`${actionLabel}: ${name}`} className="group -mx-3 flex items-center gap-3 rounded-card bg-muted px-3 py-3 transition-colors duration-200 ease-in-out hover:bg-accent">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-foreground">
        <UserRound className="size-5" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-label text-muted-foreground">{title}</p>
        <p className="truncate text-body font-semibold">{name}</p>
        <p className="flex flex-wrap items-center gap-x-2 text-label text-muted-foreground">
          {since ? <span>{sinceLabel} {since}</span> : null}
          {verified ? (
            <span className={cn('flex items-center gap-1 font-medium', textTones.positive)}>
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {verifiedLabel}
            </span>
          ) : null}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-in-out group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}
