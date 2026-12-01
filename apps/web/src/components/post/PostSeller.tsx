import { BadgeCheck, UserRound } from 'lucide-react';
import { textTones } from '@mungini/theme/tones';
import { cn } from '@mungini/ui-web';

type Props = { title: string; name: string; since: string; sinceLabel: string; verified: boolean; verifiedLabel: string };

export default function PostSeller({ title, name, since, sinceLabel, verified, verifiedLabel }: Props) {
  return (
    <section className="flex items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-foreground">
        <UserRound className="size-5" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col">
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
    </section>
  );
}
